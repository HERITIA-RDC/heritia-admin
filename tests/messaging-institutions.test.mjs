import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { createServer } from "vite";

const school = {
  id: "school-1",
  name: "École HERITIA Test",
  type: "SCHOOL",
  address: "Nairobi",
  registrationNumber: "ecole-test.heritia.org",
  foundedYear: 2026,
  description: "Institution scolaire de test",
  publicEmail: "hubert@example.org",
  phone: "+254700000000",
  website: "",
  status: "PENDING",
  members: 2,
  contributions: 0,
  admins: 1,
  contentCount: 0,
  expeditionCount: 0,
  lastActivityAt: "2026-11-25T10:00:00.000Z",
  legalDocuments: [],
};

const users = [
  {
    id: "heritia-admin-1",
    name: "Administrateur HERITIA",
    emailPublic: "admin@heritia.org",
    profileType: "HERITIA_ADMIN",
    role: "HERITIA_ADMIN",
    institution: "HERITIA",
    workspaceId: "heritia-platform",
    workspaceName: "Administration HERITIA",
    status: "VERIFIED",
    verification: "VERIFIED",
    joinedAt: "2026-01-01T00:00:00.000Z",
    lastActiveAt: "2026-11-25T10:00:00.000Z",
    publicSummary: "",
    privateDocuments: [],
  },
  {
    id: "hubert-1",
    name: "Hubert Akonkwa",
    emailPublic: "hubert@example.org",
    profileType: "INSTITUTION_ADMIN",
    role: "SCHOOL_ADMIN",
    institution: school.name,
    workspaceId: school.id,
    workspaceName: school.name,
    status: "VERIFIED",
    verification: "VERIFIED",
    joinedAt: "2026-01-01T00:00:00.000Z",
    lastActiveAt: "2026-11-25T10:00:00.000Z",
    publicSummary: "",
    privateDocuments: [],
  },
  {
    id: "school-editor-1",
    name: "Responsable scolaire",
    emailPublic: "editor@example.org",
    profileType: "TEACHER",
    role: "EDITOR",
    institution: school.name,
    workspaceId: school.id,
    workspaceName: school.name,
    status: "ACTIVE",
    verification: "VERIFIED",
    joinedAt: "2026-01-01T00:00:00.000Z",
    lastActiveAt: "2026-11-25T10:00:00.000Z",
    publicSummary: "",
    privateDocuments: [],
  },
  {
    id: "university-admin-1",
    name: "Administrateur université",
    emailPublic: "university@example.org",
    profileType: "INSTITUTION_ADMIN",
    role: "UNIVERSITY_ADMIN",
    institution: "Université Test",
    workspaceId: "university-1",
    workspaceName: "Université Test",
    status: "VERIFIED",
    verification: "VERIFIED",
    joinedAt: "2026-01-01T00:00:00.000Z",
    lastActiveAt: "2026-11-25T10:00:00.000Z",
    publicSummary: "",
    privateDocuments: [],
  },
];

test("les destinataires respectent les espaces et l'école affiche Hubert Akonkwa", async () => {
  const server = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
    logLevel: "silent",
  });

  try {
    const { buildMessageRecipients } = await server.ssrLoadModule(
      "/src/features/governance/message-participants.ts",
    );
    const { findInstitutionAdministrator } = await server.ssrLoadModule(
      "/src/features/institutions/institution-administrator.ts",
    );

    assert.equal(
      findInstitutionAdministrator(school, users)?.name,
      "Hubert Akonkwa",
    );
    assert.equal(
      findInstitutionAdministrator(
        {
          ...school,
          publicEmail: "contact@ecole-test.org",
        },
        users,
      )?.name,
      "Hubert Akonkwa",
      "l'espace de travail doit rester prioritaire sur l'e-mail public",
    );

    const centralRecipients = buildMessageRecipients({
      users,
      institutions: [school],
      currentUserId: "heritia-admin-1",
    });
    assert.deepEqual(
      centralRecipients.map((recipient) => recipient.id),
      ["hubert-1", "university-admin-1"],
    );
    assert.equal(centralRecipients[0].contextLabel, school.name);

    const schoolRecipients = buildMessageRecipients({
      users: [...users, {
        ...users[1], id: "pupil-1", name: "Élève HERITIA",
        profileType: "PUPIL", role: "LEARNER",
      }, {
        ...users[1], id: "pupil-other", name: "Élève autre école",
        profileType: "PUPIL", role: "LEARNER", workspaceId: "school-other",
      }],
      institutions: [school],
      currentUserId: "hubert-1",
      currentWorkspaceId: school.id,
      centralWorkspace: false,
    });
    assert.deepEqual(
      schoolRecipients.map((recipient) => recipient.id),
      ["heritia-admin-1", "pupil-1"],
    );
  } finally {
    await server.close();
  }
});

test("la messagerie conserve un panneau unique avant le grand écran", async () => {
  const source = await readFile(
    new URL(
      "../src/features/governance/pages/messages-v2-page.tsx",
      import.meta.url,
    ),
    "utf8",
  );

  assert.match(source, /lg:grid-cols-\[220px_/);
  assert.doesNotMatch(source, /md:grid-cols-\[220px_/);
  assert.match(source, /className="shrink-0 lg:hidden"/);
  assert.match(source, /max-h-\[92dvh\] overflow-y-auto/);
  assert.match(source, /listMessageRecipients\(\)/);
  assert.match(source, /threadId: selectedThread\.id/);
  assert.match(source, /parentMessageId: last\.id/);
  assert.match(source, /subject: selectedThread\.messages\[0\]\.subject/);
  assert.match(source, /Tous les correspondants/);
});

test("le canal temps reel annonce les nouvelles notifications", async () => {
  const source = await readFile(
    new URL(
      "../src/app/providers/remote-data-provider.tsx",
      import.meta.url,
    ),
    "utf8",
  );

  assert.match(
    source,
    /notificationService\.refresh\(\s*context\.userId,\s*context\.workspaceIds,\s*true,\s*\)/,
  );
});

test("chaque interface administrative reçoit les permissions de communication", async () => {
  const server = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
    logLevel: "silent",
  });

  try {
    const { ensureCommunicationPermissions } = await server.ssrLoadModule(
      "/src/features/authentication/communication-permissions.ts",
    );
    const memberships = [{
      workspace: {
        id: "school-1",
        type: "SCHOOL",
        name: "École Test",
      },
      roles: [{
        id: "school-admin",
        name: "Administrateur d'école",
        permissions: ["dashboard.read"],
      }],
      permissions: ["dashboard.read"],
    }];

    const normalized = ensureCommunicationPermissions(memberships);
    assert.ok(normalized[0].permissions.includes("messages.read"));
    assert.ok(normalized[0].permissions.includes("messages.create"));
    assert.ok(normalized[0].permissions.includes("notifications.read"));
    assert.ok(normalized[0].roles[0].permissions.includes("messages.create"));
    assert.equal(
      ensureCommunicationPermissions(normalized),
      normalized,
      "la normalisation doit rester stable après la première application",
    );
  } finally {
    await server.close();
  }
});
