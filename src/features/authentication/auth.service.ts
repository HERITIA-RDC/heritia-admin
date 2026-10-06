import { demoAccounts } from "@/mocks/demo-accounts.mock";
import { storageService } from "@/services/storage/storage.service";
import type { AuthSession, LoginCredentials } from "./types";

const SESSION_KEY = "session";

export const authService = {
  getSession() {
    return storageService.read<AuthSession>(SESSION_KEY);
  },

  async login(credentials: LoginCredentials) {
    await new Promise((resolve) => window.setTimeout(resolve, 500));

    const normalizedEmail = credentials.email.trim().toLocaleLowerCase("fr");
    const account = demoAccounts.find(
      ({ user }) => user.email.toLocaleLowerCase("fr") === normalizedEmail,
    );

    if (!account || account.password !== credentials.password) {
      throw new Error("Compte de démonstration ou mot de passe incorrect.");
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
