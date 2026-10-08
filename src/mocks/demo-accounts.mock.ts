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
const superAdminPermissions = [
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
  `Expert workspace · ${name}`,
  `user:${id}`,
  roleId,
  roleName,
  permissions,
);

export const demoAccounts: readonly DemoAccount[] = [
  account("demo-super-admin", "Safi Demo", "superadmin@demo.heritia.invalid", "HERITIA Super Admin", [membership("heritia-platform", "HERITIA", "HERITIA Administration", "platform", "heritia-super-admin", "HERITIA Super Admin", superAdminPermissions)]),
  account("demo-heritia-admin", "Amina Demo", "admin@demo.heritia.invalid", "HERITIA Admin · Content", [membership("heritia-platform", "HERITIA", "HERITIA Administration", "platform", "heritia-content-admin", "HERITIA Admin", platformPermissions)]),
  account("demo-school-admin", "Mado Demo School", "ecole@demo.heritia.invalid", "School admin", [membership("school-lukaya-demo", "SCHOOL", "Lukaya Demo School", "school:school-lukaya-demo", "school-admin", "School admin", schoolPermissions)], "PENDING_VERIFICATION"),
  account("demo-university-admin", "Joel Demo University", "universite@demo.heritia.invalid", "University admin", [membership("university-kongo-demo", "UNIVERSITY", "Kongo Demo University", "university:university-kongo-demo", "university-admin", "University admin", universityPermissions)]),
  account("demo-museum-admin", "Kanku Demo Museum", "musee@demo.heritia.invalid", "Museum admin", [membership("museum-memoire-demo", "MUSEUM", "Demo Memory Museum", "museum:museum-memoire-demo", "museum-admin", "Museum admin", museumPermissions)]),
  account("demo-park-admin", "Lola Demo Park", "parc@demo.heritia.invalid", "National park admin", [membership("park-ruki-demo", "NATIONAL_PARK", "Ruki Demo Park", "national-park:park-ruki-demo", "park-admin", "National park admin", parkPermissions)]),
  account("demo-community-admin", "Luzolo Demo Community", "communaute@demo.heritia.invalid", "Community Admin", [membership("community-memory-kinshasa", "COMMUNITY", "Kinshasa Memory Community", "community:community-memory-kinshasa", "community-admin", "Community Admin", communityPermissions)]),
  account("demo-teacher", "Ines Demo Teacher", "enseignant@demo.heritia.invalid", "Teacher", [expertWorkspace("demo-teacher", "Ines Demo Teacher", "teacher", "Teacher", teacherPermissions)]),
  account("demo-researcher", "Beni Demo Researcher", "chercheur@demo.heritia.invalid", "Researcher", [expertWorkspace("demo-researcher", "Beni Demo Researcher", "researcher", "Researcher")]),
  account("demo-historian-museum", "Merveille Demo Historian", "historien@demo.heritia.invalid", "Historian · Museum admin", [expertWorkspace("demo-historian-museum", "Merveille Demo Historian", "historian", "Historian"), membership("museum-horizon-demo", "MUSEUM", "Horizon Demo Museum", "museum:museum-horizon-demo", "museum-admin", "Museum admin", museumPermissions)]),
  account("demo-archaeologist", "Tumba Demo Archaeologist", "archeologue@demo.heritia.invalid", "Archaeologist", [expertWorkspace("demo-archaeologist", "Tumba Demo Archaeologist", "archaeologist", "Archaeologist")]),
  account("demo-heritage", "Nadia Demo Heritage", "patrimoine@demo.heritia.invalid", "Heritage professional", [expertWorkspace("demo-heritage", "Nadia Demo Heritage", "heritage-professional", "Heritage professional")]),
  account("demo-reading", "Lukusa Demo Reading", "lecture@demo.heritia.invalid", "Reading professional", [expertWorkspace("demo-reading", "Lukusa Demo Reading", "reading-professional", "Reading professional")]),
  account("demo-history-culture", "Sifa Demo Culture", "culture@demo.heritia.invalid", "History and culture professional", [expertWorkspace("demo-history-culture", "Sifa Demo Culture", "history-culture-professional", "History and culture professional")]),
];


