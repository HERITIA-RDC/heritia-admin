import assert from "node:assert/strict";
import test from "node:test";
import { createServer } from "vite";

test("une expédition est enregistrée après renouvellement du jeton", async () => {
  process.env.VITE_HERITIA_AUTH_MODE = "api";
  const values = new Map();
  const sessionValues = new Map();
  const browser = new EventTarget();
  browser.setTimeout = setTimeout;
  browser.clearTimeout = clearTimeout;
  browser.localStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
  browser.sessionStorage = {
    getItem: (key) => sessionValues.get(key) ?? null,
    setItem: (key, value) => sessionValues.set(key, value),
    removeItem: (key) => sessionValues.delete(key),
  };
  globalThis.window = browser;

  const server = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
    logLevel: "silent",
  });
  const originalFetch = globalThis.fetch;

  try {
    const { storageService } = await server.ssrLoadModule(
      "/src/services/storage/storage.service.ts",
    );
    const { authService } = await server.ssrLoadModule(
      "/src/features/authentication/auth.service.ts",
    );
    const { apiRequest } = await server.ssrLoadModule(
      "/src/services/api/api-client.ts",
    );
    const { registerAdminConfirmation, describeAdminMutation } = await server.ssrLoadModule(
      "/src/services/api/admin-confirmation.ts",
    );
    registerAdminConfirmation(async () => true);
    storageService.write("session", {
      authMode: "api",
      user: { id: "test-admin", email: "test@heritia.local", memberships: [] },
      activeWorkspaceId: "heritia-platform",
    });
    browser.sessionStorage.setItem("heritia-admin:access-token", "expired-access");
    browser.sessionStorage.setItem("heritia-admin:refresh-token", "valid-refresh");
    authService.getSession();

    let refreshCount = 0;
    let expiredCount = 0;
    let savedCount = 0;
    globalThis.fetch = async (url, options) => {
      if (url.endsWith("/auth/refresh")) {
        refreshCount += 1;
        assert.equal(JSON.parse(options.body).refreshToken, "valid-refresh");
        return Response.json({
          success: true,
          data: { accessToken: "renewed-access", refreshToken: "rotated-refresh" },
        });
      }
      assert.ok(url.endsWith("/admin/expeditions"));
      assert.equal(options.method, "POST");
      if (options.headers.Authorization === "Bearer expired-access") {
        expiredCount += 1;
        return Response.json(
          { success: false, error: { code: "TOKEN_INVALID", message: "Invalid or expired token" } },
          { status: 401 },
        );
      }
      assert.equal(options.headers.Authorization, "Bearer renewed-access");
      savedCount += 1;
      return Response.json({ success: true, data: { id: `expedition-${savedCount}` } });
    };

    const requests = [1, 2].map(() => apiRequest("/admin/expeditions", {
      method: "POST",
      body: { data: { title: "Test" } },
    }));
    const saved = await Promise.all(requests);
    assert.equal(saved.length, 2);
    assert.equal(expiredCount, 2);
    assert.equal(refreshCount, 1);
    assert.equal(savedCount, 2);
    assert.equal(
      browser.sessionStorage.getItem("heritia-admin:refresh-token"),
      "rotated-refresh",
    );
    assert.equal(storageService.read("session").refreshToken, undefined);

    globalThis.fetch = async (url) => {
      if (url.endsWith("/auth/refresh")) {
        return Response.json(
          { success: false, error: { code: "SESSION_INVALID", message: "Session expirée" } },
          { status: 401 },
        );
      }
      return Response.json(
        { success: false, error: { code: "TOKEN_INVALID", message: "Invalid or expired token" } },
        { status: 401 },
      );
    };
    let invalidated = 0;
    browser.addEventListener("heritia:session-invalidated", () => invalidated++);
    await assert.rejects(
      apiRequest("/admin/expeditions"),
      (error) => error.code === "SESSION_EXPIRED" && error.status === 401,
    );
    assert.equal(invalidated, 1);
    assert.equal(storageService.read("session"), null);
    assert.equal(
      browser.sessionStorage.getItem("heritia-admin:refresh-token"),
      null,
    );

    storageService.write("session", {
      authMode: "api",
      user: { id: "stale-admin", email: "stale@heritia.local", memberships: [] },
      activeWorkspaceId: "heritia-platform",
    });
    assert.equal(authService.getSession(), null);
    assert.equal(storageService.read("session"), null);

    let requestsAfterCancellation = 0;
    globalThis.fetch = async () => {
      requestsAfterCancellation += 1;
      throw new Error("La requête annulée ne doit pas partir.");
    };
    registerAdminConfirmation(async () => false);
    await assert.rejects(
      apiRequest("/admin/expeditions/expedition-1/publish", { method: "POST" }),
      (error) => error.code === "ACTION_CANCELLED",
    );
    assert.equal(requestsAfterCancellation, 0);
    assert.match(describeAdminMutation("/admin/expeditions/expedition-1/publish", "POST").title, /Publier/);
  } finally {
    globalThis.fetch = originalFetch;
    await server.close();
    delete globalThis.window;
  }
});

test("un compte joueur ne crée pas de session HERITIA Admin", async () => {
  process.env.VITE_HERITIA_AUTH_MODE = "api";
  const values = new Map();
  const sessionValues = new Map();
  globalThis.window = Object.assign(new EventTarget(), {
    setTimeout,
    clearTimeout,
    localStorage: {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
      removeItem: (key) => values.delete(key),
    },
    sessionStorage: {
      getItem: (key) => sessionValues.get(key) ?? null,
      setItem: (key, value) => sessionValues.set(key, value),
      removeItem: (key) => sessionValues.delete(key),
    },
  });
  const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "silent" });
  const originalFetch = globalThis.fetch;
  const paths = [];
  try {
    globalThis.fetch = async (url) => {
      paths.push(String(url));
      if (String(url).endsWith("/auth/login")) {
        return Response.json({ success: true, data: {
          accessToken: "player-access", refreshToken: "player-refresh",
          user: { id: "player-1", email: "player@example.test", username: "player", emailVerified: true, roles: ["LEARNER"] },
        } });
      }
      if (String(url).endsWith("/auth/logout")) return Response.json({ success: true, data: null });
      throw new Error(`Unexpected request: ${url}`);
    };
    const { authService } = await server.ssrLoadModule("/src/features/authentication/auth.service.ts");
    await assert.rejects(authService.login({ identifier: "player@example.test", password: "password" }), /ne dispose pas d'un accès/);
    assert.ok(paths.some((path) => path.endsWith("/auth/logout")));
    assert.equal(authService.getSession(), null);
    assert.equal(sessionValues.get("heritia-admin:refresh-token"), undefined);
  } finally {
    globalThis.fetch = originalFetch;
    await server.close();
    delete globalThis.window;
  }
});
