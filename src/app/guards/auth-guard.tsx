import { Navigate, Outlet, useLocation } from "react-router-dom";
import { isAccountActive } from "@/features/authentication/auth.service";
import { useAuth } from "@/features/authentication/use-auth";

export function AuthGuard() {
  const { session } = useAuth();
  const location = useLocation();

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (
    location.pathname !== "/access-status"
    && !isAccountActive(session.user.accountStatus)
  ) {
    return <Navigate to="/access-status" replace />;
  }

  return <Outlet />;
}
