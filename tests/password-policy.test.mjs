import assert from "node:assert/strict";
import test from "node:test";
import { createServer } from "vite";

test("la politique accepte les phrases de passe et refuse les secrets faibles", async () => {
  const server = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
    logLevel: "silent",
  });

  try {
    const {
      evaluatePassword,
      PASSWORD_MIN_LENGTH,
    } = await server.ssrLoadModule(
      "/src/features/authentication/password-policy.ts",
    );

    assert.equal(PASSWORD_MIN_LENGTH, 8);
    assert.equal(evaluatePassword("court").isValid, false);
    assert.equal(evaluatePassword("password").isValid, false);
    assert.equal(evaluatePassword("12345678").isValid, false);
    assert.equal(evaluatePassword("abcdefgh").isValid, false);
    assert.equal(evaluatePassword("Kivu-2026").isValid, true);
    assert.equal(
      evaluatePassword("ma longue phrase de passe heritia").isValid,
      true,
    );
    assert.equal(evaluatePassword("kivupatrimoine").isValid, true);
  } finally {
    await server.close();
  }
});
