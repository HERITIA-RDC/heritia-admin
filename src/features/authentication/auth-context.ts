import { createContext } from "react";
import type { WorkspaceMembership } from "@/shared/types/workspace.types";
import type { AuthSession, LoginCredentials } from "./types";

export interface AuthContextValue {
  session: AuthSession | null;
  activeMembership: WorkspaceMembership | null;
  login: (credentials: LoginCredentials) => Promise<AuthSession>;
  updateProfile: (
    name: string,
    title: string,
    avatarUrl?: string,
  ) => void;
  logout: () => void;
  switchWorkspace: (workspaceId: string) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
