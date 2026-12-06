import type { AdminUserRecord } from "@/features/users/types";
import { userMocks } from "@/mocks/users.mock";
import { storageService } from "@/services/storage/storage.service";

const STORAGE_KEY = "users:v1";

function readAll() {
  return storageService.read<readonly AdminUserRecord[]>(STORAGE_KEY)
    ?? userMocks;
}

function writeAll(items: readonly AdminUserRecord[]) {
  storageService.write(STORAGE_KEY, items);
  window.dispatchEvent(new CustomEvent("heritia:users-updated"));
}

export const userService = {
  list() {
    return readAll();
  },

  applyApprovedChange(
    userId: string,
    field: string,
    value: string,
  ) {
    let updated: AdminUserRecord | null = null;
    writeAll(readAll().map((item) => {
      if (item.id !== userId) return item;
      if (field === "Titre public" || field === "Public title") {
        updated = { ...item, role: value };
      } else if (field === "Institution") {
        updated = { ...item, institution: value };
      } else if (field === "Présentation publique" || field === "Public summary") {
        updated = { ...item, publicSummary: value };
      } else {
        updated = item;
      }
      return updated;
    }));
    return updated;
  },
};
