import { demoAccounts } from "@/mocks/demo-accounts.mock";
import { storageService } from "@/services/storage/storage.service";
import type { AuthSession, LoginCredentials } from "./types";

const SESSION_KEY = "session";

function migrateLegacySession(session: AuthSession | null) {
  if (!session) return null;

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
  };
  storageService.write(SESSION_KEY, migrated);
  return migrated;
}

export const authService = {
  getSession() {
    return migrateLegacySession(storageService.read<AuthSession>(SESSION_KEY));
  },

  async login(credentials: LoginCredentials) {
    await new Promise((resolve) => window.setTimeout(resolve, 500));

    const normalizedEmail = credentials.email.trim().toLocaleLowerCase("en");
    const account = demoAccounts.find(
      ({ user }) => user.email.toLocaleLowerCase("en") === normalizedEmail,
    );

    if (!account || account.password !== credentials.password) {
      throw new Error("Incorrect demo account or password.");
    }

    const session: AuthSession = {
      user: account.user,
      activeWorkspaceId: account.user.memberships[0].workspace.id,
    };

    // Le mot de passe n'entre jamais dans l'objet de session persistant.
    storageService.write(SESSION_KEY, session);
    return session;
  },

  updateSession(session: AuthSession) {
    storageService.write(SESSION_KEY, session);
  },

  updateProfile(name: string, title: string) {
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

  logout() {
    storageService.remove(SESSION_KEY);
  },
};
