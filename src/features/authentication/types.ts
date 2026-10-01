import type { DemoUser } from "@/mocks/session.mock";

export interface AuthSession {
  user: DemoUser;
  activeWorkspaceId: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}
