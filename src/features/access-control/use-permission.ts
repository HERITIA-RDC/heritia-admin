import { useAuth } from "@/features/authentication/use-auth";
import type { Permission } from "@/shared/types";

export function usePermission(permission: Permission) {
  const { activeMembership } = useAuth();
  return activeMembership?.permissions.includes(permission) ?? false;
}
