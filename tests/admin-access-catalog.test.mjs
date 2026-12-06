import assert from "node:assert/strict";
import test from "node:test";
import { createServer } from "vite";

test("le catalogue administratif conserve exactement treize catégories", async () => {
  const server = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
    logLevel: "silent",
  });

  try {
    const {
      ADMIN_ACCESS_CATALOG,
      INSTITUTION_ACCESS_TYPES,
      PROFESSIONAL_ACCESS_TYPES,
    } = await server.ssrLoadModule(
      "/src/features/authentication/admin-access-catalog.ts",
    );
    const {
      isAdministrativeIdentifier,
      normalizeAdministrativeIdentifier,
    } = await server.ssrLoadModule(
      "/src/features/authentication/types.ts",
    );
    const {
      DOCUMENT_REQUIREMENTS,
    } = await server.ssrLoadModule(
      "/src/features/authentication/document-requirements.ts",
    );

    assert.equal(ADMIN_ACCESS_CATALOG.length, 13);
    assert.equal(new Set(ADMIN_ACCESS_CATALOG.map((item) => item.type)).size, 13);
    assert.equal(INSTITUTION_ACCESS_TYPES.length, 5);
    assert.equal(PROFESSIONAL_ACCESS_TYPES.length, 7);

    const central = ADMIN_ACCESS_CATALOG.filter((item) => item.kind === "CENTRAL");
    assert.equal(central.length, 1);
    assert.equal(central[0].publicRegistration, false);

    assert.equal(
      normalizeAdministrativeIdentifier(" Musee-National.HERITIA.ORG "),
      "musee-national.heritia.org",
    );
    assert.equal(isAdministrativeIdentifier("musee-national.heritia.org"), true);
    assert.equal(isAdministrativeIdentifier("admin@heritia.org"), false);

    for (const access of ADMIN_ACCESS_CATALOG) {
      const requirements = DOCUMENT_REQUIREMENTS[access.type];
      assert.ok(Array.isArray(requirements));
      if (access.publicRegistration) {
        assert.ok(
          requirements.length >= 3,
          `${access.type} doit présenter une liste documentaire spécifique`,
        );
        assert.ok(
          requirements.some((document) => document.required),
          `${access.type} doit définir au moins une pièce obligatoire`,
        );
        assert.equal(
          new Set(requirements.map((document) => document.id)).size,
          requirements.length,
        );
      }
    }
  } finally {
    await server.close();
  }
});
