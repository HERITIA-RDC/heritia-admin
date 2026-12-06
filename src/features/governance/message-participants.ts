import type { InstitutionRecord } from "@/features/institutions/types";
import { findInstitutionAdministrator } from "@/features/institutions/institution-administrator";
import type { AdminUserRecord } from "@/features/users/types";

export interface MessageRecipient extends AdminUserRecord {
  contextLabel: string;
}

const administratorProfileTypes = new Set([
  "HERITIA_ADMIN",
  "INSTITUTION_ADMIN",
  "COMMUNITY_ADMIN",
]);
const learnerProfileTypes = new Set(["PUPIL", "STUDENT"]);

export function buildMessageRecipients(input: {
  users: readonly AdminUserRecord[];
  institutions: readonly InstitutionRecord[];
  currentUserId: string;
  currentWorkspaceId?: string;
  centralWorkspace?: boolean;
}): readonly MessageRecipient[] {
  const institutionByAdministratorId = new Map<string, InstitutionRecord>();
  for (const institution of input.institutions) {
    const administrator = findInstitutionAdministrator(
      institution,
      input.users,
    );
    if (administrator) {
      institutionByAdministratorId.set(administrator.id, institution);
    }
  }

  return input.users
    .filter((user) => {
      if (user.id === input.currentUserId
        || !["ACTIVE", "VERIFIED"].includes(user.status)) {
        return false;
      }
      if (input.centralWorkspace ?? !input.currentWorkspaceId) {
        return administratorProfileTypes.has(user.profileType)
          || (user.profileType === "TEACHER" && user.role.split(",").some((role) => role.trim() === "TEACHER"));
      }
      if (learnerProfileTypes.has(user.profileType)) {
        return user.workspaceId === input.currentWorkspaceId;
      }
      if (user.profileType === "TEACHER") {
        return user.workspaceId === input.currentWorkspaceId
          && user.role.split(",").some((role) => role.trim() === "TEACHER");
      }
      return administratorProfileTypes.has(user.profileType)
        && (user.profileType === "HERITIA_ADMIN"
          || user.workspaceId === input.currentWorkspaceId);
    })
    .map((user) => {
      const institution = institutionByAdministratorId.get(user.id);
      return {
        ...user,
        contextLabel: institution?.name
          || user.workspaceName
          || user.institution
          || user.role,
      };
    })
    .sort((left, right) => {
      const leftCentral = left.profileType === "HERITIA_ADMIN" ? 0 : 1;
      const rightCentral = right.profileType === "HERITIA_ADMIN" ? 0 : 1;
      return leftCentral - rightCentral
        || left.contextLabel.localeCompare(right.contextLabel, "fr")
        || left.name.localeCompare(right.name, "fr");
    });
}
