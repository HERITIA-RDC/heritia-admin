import {
  type ReactNode,
  useCallback,
  useEffect,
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

  useEffect(() => {
    const updateSession = () => setSession(authService.getSession());
    window.addEventListener("heritia:session-invalidated", updateSession);
    window.addEventListener("storage", updateSession);
    return () => {
      window.removeEventListener("heritia:session-invalidated", updateSession);
      window.removeEventListener("storage", updateSession);
    };
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const nextSession = await authService.login(credentials);
    setSession(nextSession);
    return nextSession;
  }, []);

  const updateProfile = useCallback((
    name: string,
    title: string,
    avatarUrl?: string,
  ) => {
    const nextSession = authService.updateProfile(name, title, avatarUrl);
    if (nextSession) setSession(nextSession);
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
      updateProfile,
    }),
    [activeMembership, login, logout, session, switchWorkspace, updateProfile],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
