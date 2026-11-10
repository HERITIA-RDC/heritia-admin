import type { DemoUser } from "@/mocks/demo-accounts.mock";

export interface AuthSession {
  user: DemoUser;
  activeWorkspaceId: string;
  dataVersion?: number;
  authMode?: "demo" | "api";
  accessToken?: string;
  refreshToken?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}
