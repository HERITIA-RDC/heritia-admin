import type { DemoUser } from "@/mocks/demo-accounts.mock";

export interface AuthSession {
  user: DemoUser;
  activeWorkspaceId: string;
  dataVersion?: number;
  authMode?: "demo" | "api";
}

export interface LoginCredentials {
  identifier: string;
  password: string;
}

export function normalizeAdministrativeIdentifier(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase("fr")
    .replace(/\s+/g, "-");
}

export function isAdministrativeIdentifier(value: string): boolean {
  return /^[a-z0-9](?:[a-z0-9-]{1,61}[a-z0-9])?\.heritia\.org$/.test(
    normalizeAdministrativeIdentifier(value),
  );
}
