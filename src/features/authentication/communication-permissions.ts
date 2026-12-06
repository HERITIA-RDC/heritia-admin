import type { Permission } from "@/shared/types";
import type { WorkspaceMembership } from "@/shared/types/workspace.types";

const communicationPermissions = [
  "messages.read",
  "messages.create",
  "notifications.read",
  "notifications.update",
] as const satisfies readonly Permission[];

function addMissingPermissions(
  permissions: readonly Permission[],
): readonly Permission[] {
  const missingPermissions = communicationPermissions.filter(
    (permission) => !permissions.includes(permission),
  );

  return missingPermissions.length
    ? [...permissions, ...missingPermissions]
    : permissions;
}

/**
 * La messagerie fait partie du socle commun de chaque interface administrative.
 * Le serveur reste responsable de vérifier l'identité et les destinataires.
 */
export function ensureCommunicationPermissions(
  memberships: readonly WorkspaceMembership[],
): readonly WorkspaceMembership[] {
  let changed = false;

  const normalizedMemberships = memberships.map((membership) => {
    const permissions = addMissingPermissions(membership.permissions);
    const roles = membership.roles.map((role) => {
      const rolePermissions = addMissingPermissions(role.permissions);
      if (rolePermissions === role.permissions) return role;
      changed = true;
      return {
        ...role,
        permissions: rolePermissions,
      };
    });

    if (permissions === membership.permissions
      && roles.every((role, index) => role === membership.roles[index])) {
      return membership;
    }

    changed = true;
    return {
      ...membership,
      roles,
      permissions,
    };
  });

  return changed ? normalizedMemberships : memberships;
}
