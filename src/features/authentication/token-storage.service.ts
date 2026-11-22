const ACCESS_TOKEN_KEY = "heritia-admin:access-token";
const REFRESH_TOKEN_KEY = "heritia-admin:refresh-token";

interface StoredTokens {
  accessToken: string | null;
  refreshToken: string | null;
}

let memoryAccessToken: string | null = null;
let memoryRefreshToken: string | null = null;

function getSessionStorage(): Storage | null {
  try {
    return window.sessionStorage ?? null;
  } catch {
    return null;
  }
}

/**
 * Les jetons de compatibilité Bearer restent limités à l'onglet courant.
 * Le contrat cible repose sur des cookies HttpOnly émis par HERITIA API.
 */
export const tokenStorageService = {
  read(): StoredTokens {
    const storage = getSessionStorage();
    return {
      accessToken: storage?.getItem(ACCESS_TOKEN_KEY) ?? memoryAccessToken,
      refreshToken: storage?.getItem(REFRESH_TOKEN_KEY) ?? memoryRefreshToken,
    };
  },

  write(accessToken?: string, refreshToken?: string): void {
    const storage = getSessionStorage();
    memoryAccessToken = accessToken ?? null;
    memoryRefreshToken = refreshToken ?? null;

    if (accessToken) {
      storage?.setItem(ACCESS_TOKEN_KEY, accessToken);
    } else {
      storage?.removeItem(ACCESS_TOKEN_KEY);
    }

    if (refreshToken) {
      storage?.setItem(REFRESH_TOKEN_KEY, refreshToken);
    } else {
      storage?.removeItem(REFRESH_TOKEN_KEY);
    }
  },

  clear(): void {
    const storage = getSessionStorage();
    memoryAccessToken = null;
    memoryRefreshToken = null;
    storage?.removeItem(ACCESS_TOKEN_KEY);
    storage?.removeItem(REFRESH_TOKEN_KEY);
  },
};
