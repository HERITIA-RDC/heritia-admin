import type { DemoUser } from "@/mocks/demo-accounts.mock";

export interface AuthSession {
  user: DemoUser;
  activeWorkspaceId: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}
