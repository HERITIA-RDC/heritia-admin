import { demoUser } from "@/mocks/session.mock";
import { storageService } from "@/services/storage/storage.service";
import type { AuthSession, LoginCredentials } from "./types";

const SESSION_KEY = "session";

export const authService = {
  getSession() {
    return storageService.read<AuthSession>(SESSION_KEY);
  },

  async login(credentials: LoginCredentials) {
    await new Promise((resolve) => window.setTimeout(resolve, 500));

    if (!credentials.email.includes("@") || credentials.password.length < 6) {
      throw new Error("Vérifiez l’adresse e-mail et le mot de passe saisis.");
    }

    const session: AuthSession = {
      user: {
        ...demoUser,
        email: credentials.email,
      },
      activeWorkspaceId: demoUser.memberships[0].workspace.id,
    };

    // Le mot de passe n'entre jamais dans l'objet de session persistant.
    storageService.write(SESSION_KEY, session);
    return session;
  },

  updateSession(session: AuthSession) {
    storageService.write(SESSION_KEY, session);
  },

  logout() {
    storageService.remove(SESSION_KEY);
  },
};
