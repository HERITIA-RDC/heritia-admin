import type { HeritiaNotification, NotificationCategory } from "@/features/notifications/types";
import { notificationMocks } from "@/mocks/notifications.mock";
import { storageService } from "@/services/storage/storage.service";

const STORAGE_KEY = "notifications:v2";

function readAll() {
  return storageService.read<readonly HeritiaNotification[]>(STORAGE_KEY)
    ?? notificationMocks;
}

function writeAll(items: readonly HeritiaNotification[]) {
  storageService.write(STORAGE_KEY, items);
  window.dispatchEvent(new CustomEvent("heritia:notifications-updated"));
}

export const notificationService = {
  listFor(userId: string, workspaceIds: readonly string[]) {
    // Une notification partagée n'est visible que dans un workspace autorisé.
    return readAll()
      .filter((item) => item.targetUserId === userId
        || (item.targetUserId === "*" && workspaceIds.includes(item.workspaceId)))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  mark(id: string, read: boolean) {
    writeAll(readAll().map((item) => item.id === id ? { ...item, read } : item));
  },

  markAll(userId: string, workspaceIds: readonly string[]) {
    writeAll(readAll().map((item) => item.targetUserId === userId
      || (item.targetUserId === "*" && workspaceIds.includes(item.workspaceId))
      ? { ...item, read: true }
      : item));
  },

  push(input: {
    targetUserId: string;
    actor: string;
    action: string;
    resource: string;
    resourceId?: string;
    resourcePath?: string;
    workspaceId: string;
    workspaceName: string;
    category: NotificationCategory;
    detail: string;
  }) {
    const item: HeritiaNotification = {
      id: `notif-${crypto.randomUUID()}`,
      ...input,
      createdAt: new Date().toISOString(),
      read: false,
    };
    writeAll([item, ...readAll()]);
    return item;
  },
};
