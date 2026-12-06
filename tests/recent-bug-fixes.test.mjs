import assert from "node:assert/strict";
import test from "node:test";
import { createServer } from "vite";

test("les quatre corrections récentes restent connectées aux services", async () => {
  const previousApiUrl = process.env.VITE_HERITIA_API_URL;
  process.env.VITE_HERITIA_API_URL = "http://localhost:3001/api/v1";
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

  try {
    const { configureApiActor } = await server.ssrLoadModule(
      "/src/services/api/api-client.ts",
    );
    const { registerAdminConfirmation } = await server.ssrLoadModule(
      "/src/services/api/admin-confirmation.ts",
    );
    const { governanceService } = await server.ssrLoadModule(
      "/src/services/governance/governance.service.ts",
    );
    const { uploadProfileImage } = await server.ssrLoadModule(
      "/src/services/profiles/profile-image.service.ts",
    );
    const {
      DEFAULT_WORKSPACE_SETTINGS,
      settingsService,
    } = await server.ssrLoadModule(
      "/src/services/settings/settings.service.ts",
    );
    const { emailNotificationService } = await server.ssrLoadModule(
      "/src/services/notifications/email-notification.service.ts",
    );
    const { notificationSoundService } = await server.ssrLoadModule(
      "/src/services/notifications/notification-sound.service.ts",
    );

    configureApiActor({
      userId: "admin-1",
      name: "Admin Test",
      role: "Administrateur HERITIA",
      workspaceId: "heritia-platform",
      workspaceName: "Administration HERITIA",
      workspaceType: "HERITIA",
      permissions: ["settings.update", "messages.read"],
    });

    let confirmationCount = 0;
    registerAdminConfirmation(async () => {
      confirmationCount += 1;
      return true;
    });

    const requests = [];
    globalThis.fetch = async (url, options = {}) => {
      requests.push({ url, options });
      if (url.endsWith("/admin/media")) {
        assert.equal(options.method, "POST");
        assert.ok(options.body instanceof File);
        return Response.json({
          success: true,
          data: { path: "/media/avatar-test.png" },
        });
      }
      if (url.endsWith("/admin/settings")) {
        const payload = JSON.parse(options.body);
        return Response.json({ success: true, data: payload.data });
      }
      if (url.endsWith("/admin/messages/message-1/read")) {
        assert.equal(options.method, "POST");
        return Response.json({ success: true, data: {} });
      }
      if (url.endsWith("/admin/messages")) {
        const payload = JSON.parse(options.body);
        assert.equal(options.method, "POST");
        assert.equal(payload.threadId, "thread-1");
        assert.equal(payload.parentMessageId, "message-1");
        assert.deepEqual(payload.recipientIds, ["admin-2"]);
        return Response.json({
          success: true,
          data: {
            id: "message-2",
            threadId: payload.threadId,
            parentMessageId: payload.parentMessageId,
            senderId: "admin-1",
            senderName: "Admin Test",
            recipientIds: payload.recipientIds,
            recipientNames: payload.recipientNames,
            subject: payload.subject,
            body: payload.body,
            workspaceId: "heritia-platform",
            workspaceName: "Administration HERITIA",
            priority: payload.priority,
            createdAt: "2026-11-25T20:00:00.000Z",
            readAtBy: {},
            importantBy: [],
            archivedBy: [],
          },
        });
      }
      throw new Error(`Requête inattendue : ${url}`);
    };

    await governanceService.markMessageRead("message-1", "admin-1");
    assert.equal(
      confirmationCount,
      0,
      "la lecture d'un message ne doit pas demander de confirmation",
    );

    const reply = await governanceService.sendMessage({
      senderId: "admin-1",
      senderName: "Admin Test",
      recipientId: "admin-2",
      recipientName: "Deuxième Admin",
      subject: "Validation d'une institution",
      body: "La pièce corrigée a bien été reçue.",
      workspaceId: "heritia-platform",
      workspaceName: "Administration HERITIA",
      priority: "NORMAL",
      threadId: "thread-1",
      parentMessageId: "message-1",
    });
    assert.equal(reply.threadId, "thread-1");
    assert.equal(reply.parentMessageId, "message-1");
    assert.equal(
      confirmationCount,
      0,
      "une réponse doit partir directement depuis le fil actif",
    );

    const avatarUrl = await uploadProfileImage(new File(
      [new Uint8Array([137, 80, 78, 71])],
      "avatar.png",
      { type: "image/png" },
    ));
    assert.equal(avatarUrl, "http://localhost:3001/media/avatar-test.png");
    assert.equal(confirmationCount, 0);

    await settingsService.save("admin-1", "heritia-platform", {
      ...DEFAULT_WORKSPACE_SETTINGS,
      profileImageUrl: avatarUrl,
      notificationEmail: true,
      notificationEmailFrequency: "IMMEDIATE",
      notificationWorkflow: true,
      notificationSecurity: false,
      notificationSound: false,
      actionSound: true,
    });

    assert.equal(confirmationCount, 1);
    assert.deepEqual(
      emailNotificationService.get("admin-1", "heritia-platform"),
      {
        enabled: true,
        frequency: "IMMEDIATE",
        workflow: true,
        security: false,
      },
    );
    assert.deepEqual(notificationSoundService.getPreferences(), {
      notificationEnabled: false,
      actionEnabled: true,
    });
    assert.equal(
      settingsService.get("admin-1", "heritia-platform").profileImageUrl,
      avatarUrl,
    );
    assert.equal(requests.length, 4);
  } finally {
    globalThis.fetch = originalFetch;
    if (previousApiUrl === undefined) delete process.env.VITE_HERITIA_API_URL;
    else process.env.VITE_HERITIA_API_URL = previousApiUrl;
    await server.close();
    delete globalThis.window;
  }
});
