import type { InstitutionRecord } from "@/features/institutions/types";
import type { AdminUserRecord } from "@/features/users/types";

const institutionAdministratorProfiles = new Set([
  "INSTITUTION_ADMIN",
  "COMMUNITY_ADMIN",
]);

function normalizeEmail(value: string | undefined): string {
  return value?.trim().toLocaleLowerCase("fr") ?? "";
}

function normalizeName(value: string | undefined): string {
  return value
    ?.trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("fr") ?? "";
}

export function findInstitutionAdministrator(
  institution: InstitutionRecord,
  users: readonly AdminUserRecord[],
): AdminUserRecord | null {
  const administrators = users.filter((user) => (
    user.status !== "SUSPENDED"
    && institutionAdministratorProfiles.has(user.profileType)
  ));
  const workspaceAdministrator = administrators.find(
    (user) => user.workspaceId === institution.id,
  );
  if (workspaceAdministrator) return workspaceAdministrator;

  const institutionName = normalizeName(institution.name);
  const namedAdministrator = administrators.find((user) => (
    normalizeName(user.workspaceName) === institutionName
    || normalizeName(user.institution) === institutionName
  ));
  if (namedAdministrator) return namedAdministrator;

  const institutionEmail = normalizeEmail(institution.publicEmail);
  if (!institutionEmail) return null;

  return administrators.find(
    (user) => normalizeEmail(user.emailPublic) === institutionEmail,
  ) ?? null;
}
