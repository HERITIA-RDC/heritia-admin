import assert from "node:assert/strict";
import test from "node:test";
import { createServer } from "vite";

test("la recherche du passeport normalise le numéro et écarte les résultats étrangers", async () => {
  const browser = new EventTarget();
  browser.setTimeout = setTimeout;
  browser.clearTimeout = clearTimeout;
  browser.location = { origin: "https://admin.heritia.test" };
  globalThis.window = browser;

  const server = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
    logLevel: "silent",
  });
  const originalFetch = globalThis.fetch;
  const requests = [];
  let items = [
    {
      culturalPassport: {
        passportNumber: "HA0002-H",
        issuedAt: "2026-12-04T00:00:00.000Z",
      },
    },
    {
      culturalPassport: {
        passportNumber: "HA0001-H",
        issuedAt: "2026-12-04T00:00:00.000Z",
      },
    },
  ];

  try {
    const {
      isPassportNumber,
      passportIdentity,
      playerService,
    } = await server.ssrLoadModule("/src/services/players/player.service.ts");
    assert.equal(isPassportNumber(" ha0001-h "), true);
    assert.equal(isPassportNumber("HA0000-H"), false);
    assert.equal(isPassportNumber("HA10000-H"), false);

    globalThis.fetch = async (url) => {
      requests.push(new URL(url, browser.location.origin));
      return Response.json({
        success: true,
        data: { items },
      });
    };

    const result = await playerService.searchByPassportNumber(
      " ha0001-h ",
      "school-1",
    );
    assert.equal(result.length, 1);
    assert.equal(passportIdentity(result[0]).number, "HA0001-H");
    assert.equal(passportIdentity(result[0]).issuedAt, "2026-12-04T00:00:00.000Z");
    assert.equal(requests[0].searchParams.get("passportNumber"), "HA0001-H");
    assert.equal(requests[0].searchParams.get("workspaceId"), "school-1");

    items = [];
    assert.deepEqual(
      await playerService.searchByPassportNumber("HA9999-H", "school-1"),
      [],
    );

    await assert.rejects(
      playerService.searchByPassportNumber("HA0000-H"),
      /format XX0001-H/,
    );
    assert.equal(requests.length, 2);
  } finally {
    globalThis.fetch = originalFetch;
    await server.close();
  }
});
