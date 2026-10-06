import type { Permission } from "@/shared/types";
import type { WorkspaceMembership } from "@/shared/types/workspace.types";

export type AccountStatus =
  | "ACTIVE"
  | "PENDING_VERIFICATION"
  | "VERIFIED"
  | "REVISION_REQUIRED"
  | "SUSPENDED";

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  title: string;
  accountStatus: AccountStatus;
  memberships: readonly WorkspaceMembership[];
}

export interface DemoAccount {
  user: DemoUser;
  password: string;
}

const commonPermissions = [
  "dashboard.read",
  "notifications.read",
  "notifications.update",
  "settings.read",
  "settings.update",
] as const satisfies readonly Permission[];

// Les contributeurs produisent et soumettent, mais ne publient jamais directement.
const contributorPermissions = [
  ...commonPermissions,
  "articles.read",
  "articles.create",
  "articles.update",
  "articles.submit",
  "articles.archive",
  "archives.read",
  "archives.restore",
  "verification.read",
] as const satisfies readonly Permission[];

const platformPermissions = [
  ...commonPermissions,
  "users.read",
  "users.update",
  "institutions.read",
  "institutions.update",
  "verification.read",
  "verification.review",
  "articles.read",
  "articles.create",
  "articles.update",
  "articles.submit",
  "articles.review",
  "articles.approve",
  "articles.publish",
  "articles.archive",
  "archives.read",
  "archives.restore",
  "museum.read",
  "museum.update",
  "parks.read",
  "parks.update",
  "explorer.read",
  "explorer.update",
  "chronology.read",
  "chronology.update",
  "expeditions.read",
  "expeditions.update",
  "communities.read",
  "communities.moderate",
  "moderation.read",
  "moderation.decide",
  "audit.read",
] as const satisfies readonly Permission[];

// Les opérations de sécurité et de suppression restent propres au Super Admin.
const superAdminPermissions = [
  ...platformPermissions,
  "roles.read",
  "roles.update",
  "permissions.read",
  "permissions.update",
  "security.manage",
  "articles.delete",
] as const satisfies readonly Permission[];

const institutionPermissions = [
  ...contributorPermissions,
  "institutions.read",
  "institutions.update",
  "users.read",
  "expeditions.read",
  "expeditions.update",
] as const satisfies readonly Permission[];

const museumPermissions = [
  ...institutionPermissions,
  "museum.read",
  "museum.collections.create",
  "museum.collections.update",
  "museum.objects.read",
  "museum.objects.create",
  "museum.objects.update",
  "museum.objects.submit",
] as const satisfies readonly Permission[];

const parkPermissions = [
  ...institutionPermissions,
  "parks.read",
  "parks.update",
  "parks.observations.create",
  "parks.observations.submit",
] as const satisfies readonly Permission[];

const schoolPermissions = [
  ...institutionPermissions,
  "education.content.create",
  "education.content.update",
  "education.content.submit",
] as const satisfies readonly Permission[];

const universityPermissions = [
  ...institutionPermissions,
  "research.read",
  "research.create",
  "research.update",
  "research.submit",
] as const satisfies readonly Permission[];

const teacherPermissions = [
  ...contributorPermissions,
  "education.content.create",
  "education.content.update",
  "education.content.submit",
  "expeditions.read",
] as const satisfies readonly Permission[];

function membership(
  id: string,
  type: WorkspaceMembership["workspace"]["type"],
  name: string,
  scope: string,
  roleId: string,
  roleName: string,
  permissions: readonly Permission[],
): WorkspaceMembership {
  return {
    workspace: { id, type, name, scope },
    roles: [{ id: roleId, name: roleName, permissions }],
    permissions,
  };
}

function account(
  id: string,
  name: string,
  email: string,
  title: string,
  memberships: readonly WorkspaceMembership[],
  accountStatus: AccountStatus = "VERIFIED",
): DemoAccount {
  return {
    password: "HeritiaDemo2026!",
    user: { id, name, email, title, accountStatus, memberships },
  };
}

const expertWorkspace = (
  id: string,
  name: string,
  roleId: string,
  roleName: string,
  permissions: readonly Permission[] = contributorPermissions,
) => membership(
  `expert-${id}`,
  "EXPERT",
  `Espace expert · ${name}`,
  `user:${id}`,
  roleId,
  roleName,
  permissions,
);

export const demoAccounts: readonly DemoAccount[] = [
  account("demo-super-admin", "Safi Démo", "superadmin@demo.heritia.invalid", "HERITIA Super Admin", [membership("heritia-platform", "HERITIA", "Administration HERITIA", "platform", "heritia-super-admin", "HERITIA Super Admin", superAdminPermissions)]),
  account("demo-heritia-admin", "Amina Démo", "admin@demo.heritia.invalid", "HERITIA Admin · Contenus", [membership("heritia-platform", "HERITIA", "Administration HERITIA", "platform", "heritia-content-admin", "HERITIA Admin", platformPermissions)]),
  account("demo-school-admin", "Mado École Démo", "ecole@demo.heritia.invalid", "Admin École", [membership("school-lukaya-demo", "SCHOOL", "École Démo de Lukaya", "school:school-lukaya-demo", "school-admin", "Admin École", schoolPermissions)], "PENDING_VERIFICATION"),
  account("demo-university-admin", "Joël Université Démo", "universite@demo.heritia.invalid", "Admin Université", [membership("university-kongo-demo", "UNIVERSITY", "Université Démo du Kongo", "university:university-kongo-demo", "university-admin", "Admin Université", universityPermissions)]),
  account("demo-museum-admin", "Kanku Musée Démo", "musee@demo.heritia.invalid", "Admin Musée", [membership("museum-memoire-demo", "MUSEUM", "Musée Démo de la Mémoire", "museum:museum-memoire-demo", "museum-admin", "Admin Musée", museumPermissions)]),
  account("demo-park-admin", "Lola Parc Démo", "parc@demo.heritia.invalid", "Admin Parc National", [membership("park-ruki-demo", "NATIONAL_PARK", "Parc Démo de la Ruki", "national-park:park-ruki-demo", "park-admin", "Admin Parc National", parkPermissions)]),
  account("demo-teacher", "Inès Enseignante Démo", "enseignant@demo.heritia.invalid", "Enseignante", [expertWorkspace("demo-teacher", "Inès Enseignante Démo", "teacher", "Enseignante", teacherPermissions)]),
  account("demo-researcher", "Beni Chercheur Démo", "chercheur@demo.heritia.invalid", "Chercheur", [expertWorkspace("demo-researcher", "Beni Chercheur Démo", "researcher", "Chercheur")]),
  account("demo-historian-museum", "Merveille Historienne Démo", "historien@demo.heritia.invalid", "Historienne · Admin Musée", [expertWorkspace("demo-historian-museum", "Merveille Historienne Démo", "historian", "Historienne"), membership("museum-horizon-demo", "MUSEUM", "Musée Démo Horizon", "museum:museum-horizon-demo", "museum-admin", "Admin Musée", museumPermissions)]),
  account("demo-archaeologist", "Tumba Archéologue Démo", "archeologue@demo.heritia.invalid", "Archéologue", [expertWorkspace("demo-archaeologist", "Tumba Archéologue Démo", "archaeologist", "Archéologue")]),
  account("demo-heritage", "Nadia Patrimoine Démo", "patrimoine@demo.heritia.invalid", "Professionnelle du patrimoine", [expertWorkspace("demo-heritage", "Nadia Patrimoine Démo", "heritage-professional", "Professionnelle du patrimoine")]),
  account("demo-reading", "Lukusa Lecture Démo", "lecture@demo.heritia.invalid", "Professionnel de la lecture", [expertWorkspace("demo-reading", "Lukusa Lecture Démo", "reading-professional", "Professionnel de la lecture")]),
  account("demo-history-culture", "Sifa Culture Démo", "culture@demo.heritia.invalid", "Professionnelle histoire et culture", [expertWorkspace("demo-history-culture", "Sifa Culture Démo", "history-culture-professional", "Professionnelle histoire et culture")]),
];
