import type { ReactNode } from "react";
import type { Permission } from "@/shared/types";
import { usePermission } from "./use-permission";

export function PermissionGate({
  permission,
  children,
  fallback = null,
}: {
  permission: Permission;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return usePermission(permission) ? children : fallback;
}
