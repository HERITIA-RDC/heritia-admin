import {
  type ReactNode,
  useCallback,
  useMemo,
  useState,
} from "react";
import { authService } from "./auth.service";
import { AuthContext } from "./auth-context";
import type { AuthSession, LoginCredentials } from "./types";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() =>
    authService.getSession(),
  );

  const login = useCallback(async (credentials: LoginCredentials) => {
    setSession(await authService.login(credentials));
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setSession(null);
  }, []);

  const switchWorkspace = useCallback((activeWorkspaceId: string) => {
    setSession((current) => {
      if (!current) {
        return current;
      }

      const next = {
        ...current,
        activeWorkspaceId,
      };
      authService.updateSession(next);
      return next;
    });
  }, []);

  const activeMembership = useMemo(
    () =>
      session?.user.memberships.find(
        ({ workspace }) => workspace.id === session.activeWorkspaceId,
      ) ?? null,
    [session],
  );

  const value = useMemo(
    () => ({
      session,
      activeMembership,
      login,
      logout,
      switchWorkspace,
    }),
    [activeMembership, login, logout, session, switchWorkspace],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
