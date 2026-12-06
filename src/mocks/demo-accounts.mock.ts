import type { Permission } from "@/shared/types";
import type { WorkspaceMembership } from "@/shared/types/workspace.types";

export type AccountStatus =
  | "ACTIVE"
  | "PENDING_VERIFICATION"
  | "VERIFIED"
  | "REVISION_REQUIRED"
  | "REJECTED"
  | "SUSPENDED";

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  administrativeIdentifier: string;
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
  "messages.read",
  "messages.create",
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

export const platformPermissions = [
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
  "expeditions.review",
  "expeditions.approve",
  "expeditions.publish",
  "communities.read",
  "communities.moderate",
  "players.read",
  "governance.read",
  "assignments.read",
  "assignments.update",
  "moderation.read",
  "moderation.decide",
  "audit.read",
] as const satisfies readonly Permission[];

// Les opérations de sécurité et de suppression restent propres au Super Admin.
export const superAdminPermissions = [
  ...platformPermissions,
  "roles.read",
  "roles.update",
  "permissions.read",
  "permissions.update",
  "security.manage",
  "governance.manage",
  "assignments.create",
  "internal-admins.manage",
  "articles.delete",
] as const satisfies readonly Permission[];

const institutionPermissions = [
  ...contributorPermissions,
  "internal-admins.manage",
  "institutions.read",
  "institutions.update",
  "users.read",
  "players.read",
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
  "players.read",
] as const satisfies readonly Permission[];

const communityPermissions = [
  ...contributorPermissions,
  "internal-admins.manage",
  "communities.read",
  "communities.moderate",
  "users.read",
  "players.read",
  "challenges.read",
  "challenges.create",
  "expeditions.read",
  "expeditions.update",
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
  const identifierBase = email.split("@")[0]
    .toLocaleLowerCase("fr")
    .replace(/[^a-z0-9-]/g, "-");

  return {
    password: "HeritiaDemo2026!",
    user: {
      id,
      name,
      email,
      administrativeIdentifier: `${identifierBase}.heritia.org`,
      title,
      accountStatus,
      memberships,
    },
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
  account("demo-super-admin", "Safi Démo", "superadmin@demo.heritia.invalid", "Super Admin HERITIA", [membership("heritia-platform", "HERITIA", "Administration HERITIA", "plateforme", "heritia-super-admin", "Super Admin HERITIA", superAdminPermissions)]),
  account("demo-heritia-admin", "Amina Démo", "admin@demo.heritia.invalid", "Administratrice HERITIA · Contenus", [membership("heritia-platform", "HERITIA", "Administration HERITIA", "plateforme", "heritia-content-admin", "Administrateur HERITIA", platformPermissions)]),
  account("demo-school-admin", "Mado École Démo", "ecole@demo.heritia.invalid", "Administratrice d’école", [membership("school-lukaya-demo", "SCHOOL", "École Démo Lukaya", "école:school-lukaya-demo", "school-admin", "Administrateur d’école", schoolPermissions)], "PENDING_VERIFICATION"),
  account("demo-university-admin", "Joël Université Démo", "universite@demo.heritia.invalid", "Administrateur d’université", [membership("university-kongo-demo", "UNIVERSITY", "Université Démo Kongo", "université:university-kongo-demo", "university-admin", "Administrateur d’université", universityPermissions)]),
  account("demo-museum-admin", "Kanku Musée Démo", "musee@demo.heritia.invalid", "Administrateur de musée", [membership("museum-memoire-demo", "MUSEUM", "Musée Démo de la Mémoire", "musée:museum-memoire-demo", "museum-admin", "Administrateur de musée", museumPermissions)]),
  account("demo-park-admin", "Lola Parc Démo", "parc@demo.heritia.invalid", "Administratrice de parc national", [membership("park-ruki-demo", "NATIONAL_PARK", "Parc Démo de la Ruki", "parc-national:park-ruki-demo", "park-admin", "Administrateur de parc national", parkPermissions)]),
  account("demo-community-admin", "Luzolo Communauté Démo", "communaute@demo.heritia.invalid", "Administratrice de communauté", [membership("community-memory-kinshasa", "COMMUNITY", "Communauté Mémoire de Kinshasa", "communauté:community-memory-kinshasa", "community-admin", "Administrateur de communauté", communityPermissions)]),
  account("demo-teacher", "Inès Enseignante Démo", "enseignant@demo.heritia.invalid", "Enseignante", [expertWorkspace("demo-teacher", "Inès Enseignante Démo", "teacher", "Enseignante", teacherPermissions)]),
  account("demo-researcher", "Beni Chercheur Démo", "chercheur@demo.heritia.invalid", "Chercheur", [expertWorkspace("demo-researcher", "Beni Chercheur Démo", "researcher", "Chercheur")]),
  account("demo-historian-museum", "Merveille Historienne Démo", "historien@demo.heritia.invalid", "Historienne · Administratrice de musée", [expertWorkspace("demo-historian-museum", "Merveille Historienne Démo", "historian", "Historienne"), membership("museum-horizon-demo", "MUSEUM", "Musée Démo Horizon", "musée:museum-horizon-demo", "museum-admin", "Administrateur de musée", museumPermissions)]),
  account("demo-archaeologist", "Tumba Archéologue Démo", "archeologue@demo.heritia.invalid", "Archéologue", [expertWorkspace("demo-archaeologist", "Tumba Archéologue Démo", "archaeologist", "Archéologue")]),
  account("demo-heritage", "Nadia Patrimoine Démo", "patrimoine@demo.heritia.invalid", "Professionnelle du patrimoine", [expertWorkspace("demo-heritage", "Nadia Patrimoine Démo", "heritage-professional", "Professionnelle du patrimoine")]),
  account("demo-reading", "Lukusa Lecture Démo", "lecture@demo.heritia.invalid", "Professionnelle de la lecture", [expertWorkspace("demo-reading", "Lukusa Lecture Démo", "reading-professional", "Professionnelle de la lecture")]),
  account("demo-history-culture", "Sifa Culture Démo", "culture@demo.heritia.invalid", "Professionnelle de l’histoire et de la culture", [expertWorkspace("demo-history-culture", "Sifa Culture Démo", "history-culture-professional", "Professionnelle de l’histoire et de la culture")]),
];


