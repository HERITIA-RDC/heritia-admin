import { STORAGE_PREFIX } from "@/shared/constants";

function getKey(key: string) {
  return `${STORAGE_PREFIX}:${key}`;
}

export const storageService = {
  read<T>(key: string): T | null {
    const value = window.localStorage.getItem(getKey(key));

    if (!value) {
      return null;
    }

    try {
      return JSON.parse(value) as T;
    } catch {
      return null;
    }
  },

  write<T>(key: string, value: T) {
    window.localStorage.setItem(getKey(key), JSON.stringify(value));
  },

  remove(key: string) {
    window.localStorage.removeItem(getKey(key));
  },
};
