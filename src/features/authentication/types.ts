import type { DemoUser } from "@/mocks/demo-accounts.mock";

export interface AuthSession {
  user: DemoUser;
  activeWorkspaceId: string;
  dataVersion?: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}
