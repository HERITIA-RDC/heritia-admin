import { Navigate, Outlet, useParams } from "react-router-dom";
import { getWorkspaceHome } from "@/app/router/workspace-routing";
import { useAuth } from "@/features/authentication/use-auth";
import type { WorkspaceType } from "@/shared/types/workspace.types";

export function WorkspaceGuard({
  expectedType,
}: {
  expectedType?: WorkspaceType;
}) {
  const { activeMembership, session } = useAuth();
  const { workspaceId } = useParams();

  if (!activeMembership || !session) {
    return <Navigate to="/login" replace />;
  }

  const canAccessId = !workspaceId || session.user.memberships.some(
    ({ workspace }) => workspace.id === workspaceId,
  );
  const canAccessType = !expectedType || activeMembership.workspace.type === expectedType;

  return canAccessId && canAccessType
    ? <Outlet />
    : <Navigate to={getWorkspaceHome(activeMembership.workspace)} replace />;
}
