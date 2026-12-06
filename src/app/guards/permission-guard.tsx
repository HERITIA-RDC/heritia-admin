import { Navigate, Outlet } from "react-router-dom";
import { usePermission } from "@/features/access-control/use-permission";
import type { Permission } from "@/shared/types";

export function PermissionGuard({ permission }: { permission: Permission }) {
  return usePermission(permission) ? <Outlet /> : <Navigate to="/unauthorized" replace />;
}
