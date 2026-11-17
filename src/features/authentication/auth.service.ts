import {
  demoAccounts,
  platformPermissions,
  superAdminPermissions,
  type DemoUser,
} from "@/mocks/demo-accounts.mock";
import {
  ApiError,
  apiRequest,
  configureApiAccessToken,
  configureApiTokenRefresh,
} from "@/services/api/api-client";
import { storageService } from "@/services/storage/storage.service";
import type { WorkspaceMembership } from "@/shared/types/workspace.types";
import type { AuthSession, LoginCredentials } from "./types";

const SESSION_KEY = "session";
const CURRENT_DATA_VERSION = 3;
const SESSION_INVALIDATED_EVENT = "heritia:session-invalidated";

interface ApiTokens {
  accessToken: string;
  refreshToken: string;
}

interface ApiLoginResult {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    username: string;
    displayName: string | null;
    emailVerified: boolean;
    roles: readonly string[];
  };
}

export function isApiAuthenticationEnabled(): boolean {
  return String(import.meta.env.VITE_HERITIA_AUTH_MODE ?? "demo")
    .toLocaleLowerCase("en") === "api";
}

function createApiMembership(roles: readonly string[]): WorkspaceMembership {
  const isAdmin = roles.includes("ADMIN");
  const permissions = isAdmin ? superAdminPermissions : platformPermissions;
  const roleName = isAdmin
    ? "Super Admin HERITIA"
    : roles.join(", ") || "Administrateur HERITIA";

  return {
    workspace: {
      id: "heritia-platform",
      type: "HERITIA",
      name: "Administration HERITIA",
      scope: "plateforme",
    },
    roles: [{
      id: `api-${roles[0]?.toLocaleLowerCase("en") ?? "admin"}`,
      name: roleName,
      permissions,
    }],
    permissions,
  };
}

function createApiUser(result: ApiLoginResult): DemoUser {
  const displayName = result.user.displayName?.trim()
    || result.user.username.trim()
    || result.user.email;
  const membership = createApiMembership(result.user.roles);

  return {
    id: result.user.id,
    name: displayName,
    email: result.user.email,
    title: membership.roles[0]?.name ?? "Administrateur HERITIA",
    accountStatus: result.user.emailVerified
      ? "VERIFIED"
      : "PENDING_VERIFICATION",
    memberships: [membership],
  };
}

function migrateLegacySession(session: AuthSession | null): AuthSession | null {
  if (!session || session.authMode === "api") return session;

  const canonicalAccount = demoAccounts.find(
    ({ user }) =>
      user.email.toLocaleLowerCase("fr")
        === session.user.email.toLocaleLowerCase("fr"),
  );
  if (canonicalAccount && session.dataVersion !== CURRENT_DATA_VERSION) {
    const activeWorkspaceId = canonicalAccount.user.memberships.some(
      ({ workspace }) => workspace.id === session.activeWorkspaceId,
    )
      ? session.activeWorkspaceId
      : canonicalAccount.user.memberships[0].workspace.id;
    const refreshed: AuthSession = {
      user: canonicalAccount.user,
      activeWorkspaceId,
      dataVersion: CURRENT_DATA_VERSION,
      authMode: "demo",
    };
    storageService.write(SESSION_KEY, refreshed);
    return refreshed;
  }

  const legacyDemo = session.user.id === "usr-demo-admin"
    || session.user.email === "admin@heritia.demo";
  if (!legacyDemo) return session;

  const currentDemo = demoAccounts.find(
    ({ user }) => user.email === "admin@demo.heritia.invalid",
  );
  if (!currentDemo) return session;

  const migrated: AuthSession = {
    user: currentDemo.user,
    activeWorkspaceId: currentDemo.user.memberships.some(
      ({ workspace }) => workspace.id === session.activeWorkspaceId,
    )
      ? session.activeWorkspaceId
      : currentDemo.user.memberships[0].workspace.id,
    dataVersion: CURRENT_DATA_VERSION,
    authMode: "demo",
  };
  storageService.write(SESSION_KEY, migrated);
  return migrated;
}

function readConfiguredSession(): AuthSession | null {
  const session = migrateLegacySession(
    storageService.read<AuthSession>(SESSION_KEY),
  );
  const expectsApi = isApiAuthenticationEnabled();
  const usesApi = session?.authMode === "api";

  if (session && expectsApi !== usesApi) {
    storageService.remove(SESSION_KEY);
    configureApiAccessToken(null);
    return null;
  }

  configureApiAccessToken(session?.accessToken ?? null);
  return session;
}

async function refreshApiSession(): Promise<string | null> {
  const session = storageService.read<AuthSession>(SESSION_KEY);
  if (session?.authMode !== "api" || !session.refreshToken) return null;

  try {
    const tokens = await apiRequest<ApiTokens>("/auth/refresh", {
      method: "POST",
      body: { refreshToken: session.refreshToken },
    });
    const latest = storageService.read<AuthSession>(SESSION_KEY);
    if (latest?.authMode !== "api") return null;
    if (latest.refreshToken !== session.refreshToken) {
      configureApiAccessToken(latest.accessToken ?? null);
      return latest.accessToken ?? null;
    }

    storageService.write(SESSION_KEY, {
      ...latest,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
    configureApiAccessToken(tokens.accessToken);
    return tokens.accessToken;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      const latest = storageService.read<AuthSession>(SESSION_KEY);
      if (latest?.authMode === "api"
        && latest.refreshToken !== session.refreshToken) {
        configureApiAccessToken(latest.accessToken ?? null);
        return latest.accessToken ?? null;
      }
      storageService.remove(SESSION_KEY);
      configureApiAccessToken(null);
      window.dispatchEvent(new Event(SESSION_INVALIDATED_EVENT));
      throw new ApiError(
        "Votre session a expiré. Connectez-vous de nouveau.",
        "SESSION_EXPIRED",
        401,
      );
    }
    throw error;
  }
}

configureApiTokenRefresh(refreshApiSession);

async function loginWithApi(
  credentials: LoginCredentials,
): Promise<AuthSession> {
  const result = await apiRequest<ApiLoginResult>("/auth/login", {
    method: "POST",
    body: {
      email: credentials.email.trim().toLocaleLowerCase("en"),
      password: credentials.password,
    },
  });
  const user = createApiUser(result);
  const session: AuthSession = {
    user,
    activeWorkspaceId: user.memberships[0].workspace.id,
    dataVersion: CURRENT_DATA_VERSION,
    authMode: "api",
    accessToken: result.accessToken,
    refreshToken: result.refreshToken,
  };
  configureApiAccessToken(result.accessToken);
  storageService.write(SESSION_KEY, session);
  return session;
}

async function loginWithDemo(
  credentials: LoginCredentials,
): Promise<AuthSession> {
  await new Promise((resolve) => window.setTimeout(resolve, 500));
  const normalizedEmail = credentials.email.trim().toLocaleLowerCase("en");
  const account = demoAccounts.find(
    ({ user }) => user.email.toLocaleLowerCase("en") === normalizedEmail,
  );

  if (!account || account.password !== credentials.password) {
    throw new Error("Compte de démonstration ou mot de passe incorrect.");
  }

  const session: AuthSession = {
    user: account.user,
    activeWorkspaceId: account.user.memberships[0].workspace.id,
    dataVersion: CURRENT_DATA_VERSION,
    authMode: "demo",
  };
  storageService.write(SESSION_KEY, session);
  return session;
}

export const authService = {
  getSession(): AuthSession | null {
    return readConfiguredSession();
  },

  login(credentials: LoginCredentials): Promise<AuthSession> {
    return isApiAuthenticationEnabled()
      ? loginWithApi(credentials)
      : loginWithDemo(credentials);
  },

  updateSession(session: AuthSession): void {
    const latest = storageService.read<AuthSession>(SESSION_KEY);
    storageService.write(SESSION_KEY, session.authMode === "api" && latest?.authMode === "api"
      ? { ...session, accessToken: latest.accessToken, refreshToken: latest.refreshToken }
      : session);
  },

  updateProfile(name: string, title: string): AuthSession | null {
    const session = this.getSession();
    if (!session) return null;
    const next = {
      ...session,
      user: {
        ...session.user,
        name,
        title,
      },
    };
    storageService.write(SESSION_KEY, next);
    return next;
  },

  logout(): void {
    const session = this.getSession();
    if (session?.authMode === "api" && session.refreshToken) {
      void apiRequest("/auth/logout", {
        method: "POST",
        body: { refreshToken: session.refreshToken },
      }).catch(() => {
        // La session locale doit pouvoir être fermée même si l'API est hors ligne.
      });
    }
    configureApiAccessToken(null);
    storageService.remove(SESSION_KEY);
  },
};
