import {
  demoAccounts,
  platformPermissions,
  superAdminPermissions,
  type AccountStatus,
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
import { tokenStorageService } from "./token-storage.service";
import {
  normalizeAdministrativeIdentifier,
  type AuthSession,
  type LoginCredentials,
} from "./types";
import { ensureCommunicationPermissions } from "./communication-permissions";

const SESSION_KEY = "session";
const CURRENT_DATA_VERSION = 4;
const SESSION_INVALIDATED_EVENT = "heritia:session-invalidated";

interface ApiTokens {
  accessToken?: string;
  refreshToken?: string;
}

interface ApiLoginResult extends ApiTokens {
  user: {
    id: string;
    email: string;
    username?: string;
    administrativeIdentifier?: string;
    displayName?: string | null;
    avatarUrl?: string | null;
    emailVerified: boolean;
    accountStatus?: string;
    roles: readonly string[];
    memberships?: readonly WorkspaceMembership[];
  };
}

function normalizeAccountStatus(
  status: string | undefined,
  emailVerified: boolean,
): AccountStatus {
  if (status === "ACTIVE" || status === "VERIFIED") return status;
  if (status === "REVISION_REQUIRED") return status;
  if (status === "SUSPENDED" || status === "REJECTED") return status;
  if (status) return "PENDING_VERIFICATION";
  return emailVerified ? "ACTIVE" : "PENDING_VERIFICATION";
}

export function isApiAuthenticationEnabled(): boolean {
  return String(import.meta.env.VITE_HERITIA_AUTH_MODE ?? "demo")
    .toLocaleLowerCase("en") === "api";
}

export function isAccountActive(status: AccountStatus): boolean {
  return status === "ACTIVE" || status === "VERIFIED";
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
  const username = result.user.username?.trim() ?? "";
  const displayName = result.user.displayName?.trim()
    || username
    || result.user.email;
  const receivedMemberships = result.user.memberships?.length
    ? result.user.memberships
    : [createApiMembership(result.user.roles)];
  const memberships = ensureCommunicationPermissions(receivedMemberships);

  return {
    id: result.user.id,
    name: displayName,
    email: result.user.email,
    avatarUrl: result.user.avatarUrl ?? undefined,
    administrativeIdentifier: result.user.administrativeIdentifier
      ?? `${username || result.user.email.split("@")[0]}.heritia.org`,
    title: memberships[0]?.roles[0]?.name ?? "Administrateur HERITIA",
    accountStatus: normalizeAccountStatus(
      result.user.accountStatus,
      result.user.emailVerified,
    ),
    memberships,
  };
}

function migrateLegacySession(session: AuthSession | null): AuthSession | null {
  if (!session || session.authMode === "api") return session;

  const canonicalAccount = demoAccounts.find(
    ({ user }) => user.email.toLocaleLowerCase("fr")
      === session.user.email.toLocaleLowerCase("fr"),
  );
  if (!canonicalAccount || session.dataVersion === CURRENT_DATA_VERSION) {
    return session;
  }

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

function readConfiguredSession(): AuthSession | null {
  const stored = storageService.read<AuthSession & ApiTokens>(SESSION_KEY);
  if (stored?.authMode === "api" && (stored.accessToken || stored.refreshToken)) {
    tokenStorageService.write(stored.accessToken, stored.refreshToken);
    storageService.write<AuthSession>(SESSION_KEY, {
      user: stored.user,
      activeWorkspaceId: stored.activeWorkspaceId,
      dataVersion: CURRENT_DATA_VERSION,
      authMode: "api",
    });
  }

  let session = migrateLegacySession(stored);
  const { accessToken } = tokenStorageService.read();
  if (session?.authMode === "api" && !accessToken) {
    storageService.remove(SESSION_KEY);
    tokenStorageService.clear();
    configureApiAccessToken(null);
    return null;
  }
  if (session?.authMode === "api") {
    const memberships = ensureCommunicationPermissions(
      session.user.memberships,
    );
    if (memberships !== session.user.memberships) {
      session = {
        ...session,
        user: {
          ...session.user,
          memberships,
        },
      };
      storageService.write(SESSION_KEY, session);
    }
  }
  const expectsApi = isApiAuthenticationEnabled();
  const usesApi = session?.authMode === "api";

  if (session && expectsApi !== usesApi) {
    storageService.remove(SESSION_KEY);
    tokenStorageService.clear();
    configureApiAccessToken(null);
    return null;
  }

  configureApiAccessToken(accessToken);
  return session;
}

async function refreshApiSession(): Promise<string | null> {
  const tokens = tokenStorageService.read();
  if (!tokens.refreshToken) return null;

  try {
    const nextTokens = await apiRequest<ApiTokens>("/auth/refresh", {
      method: "POST",
      body: { refreshToken: tokens.refreshToken },
    });
    if (!nextTokens.accessToken) return null;

    tokenStorageService.write(
      nextTokens.accessToken,
      nextTokens.refreshToken ?? tokens.refreshToken,
    );
    configureApiAccessToken(nextTokens.accessToken);
    return nextTokens.accessToken;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      tokenStorageService.clear();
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
  const identifier = normalizeAdministrativeIdentifier(credentials.identifier);
  const result = await apiRequest<ApiLoginResult>("/auth/login", {
    method: "POST",
    body: {
      identifier,
      email: identifier.includes("@") ? identifier : undefined,
      password: credentials.password,
    },
  });
  const hasAdministrativeContext = Boolean(result.user.memberships?.length)
    || Boolean(result.user.administrativeIdentifier)
    || result.user.roles.some((role) => role === "ADMIN" || role === "HERITIA_ADMIN");
  if (!hasAdministrativeContext) {
    if (result.refreshToken) {
      await apiRequest("/auth/logout", {
        method: "POST",
        body: { refreshToken: result.refreshToken },
      }).catch(() => {});
    }
    throw new Error("Ce compte ne dispose pas d'un accès à HERITIA Admin.");
  }
  const user = createApiUser(result);
  const session: AuthSession = {
    user,
    activeWorkspaceId: user.memberships[0].workspace.id,
    dataVersion: CURRENT_DATA_VERSION,
    authMode: "api",
  };

  tokenStorageService.write(result.accessToken, result.refreshToken);
  configureApiAccessToken(result.accessToken ?? null);
  storageService.write(SESSION_KEY, session);
  return session;
}

async function loginWithDemo(
  credentials: LoginCredentials,
): Promise<AuthSession> {
  await new Promise((resolve) => window.setTimeout(resolve, 350));
  const identifier = normalizeAdministrativeIdentifier(credentials.identifier);
  const account = demoAccounts.find(({ user }) => (
    user.administrativeIdentifier.toLocaleLowerCase("fr") === identifier
      || user.email.toLocaleLowerCase("fr") === identifier
  ));

  if (!account || account.password !== credentials.password) {
    throw new Error("Identifiant administratif ou mot de passe incorrect.");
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
    storageService.write(SESSION_KEY, session);
  },

  updateProfile(
    name: string,
    title: string,
    avatarUrl?: string,
  ): AuthSession | null {
    const session = this.getSession();
    if (!session) return null;
    const next = {
      ...session,
      user: {
        ...session.user,
        name,
        title,
        avatarUrl,
      },
    };
    storageService.write(SESSION_KEY, next);
    return next;
  },

  logout(): void {
    const { refreshToken } = tokenStorageService.read();
    if (isApiAuthenticationEnabled()) {
      void apiRequest("/auth/logout", {
        method: "POST",
        body: refreshToken ? { refreshToken } : {},
      }).catch(() => {
        // La fermeture locale reste prioritaire si le serveur est indisponible.
      });
    }
    tokenStorageService.clear();
    configureApiAccessToken(null);
    storageService.remove(SESSION_KEY);
  },
};
