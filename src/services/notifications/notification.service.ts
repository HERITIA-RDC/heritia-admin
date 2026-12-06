import type { HeritiaNotification } from "@/features/notifications/types";
import { apiRequest } from "@/services/api/api-client";
import { emitDataEvent, replaceById } from "@/services/api/cache";
import { notificationSoundService } from "@/services/notifications/notification-sound.service";

interface PaginatedNotifications {
  items: readonly HeritiaNotification[];
}

const EVENT_NAME = "heritia:notifications-updated";
let cache: readonly HeritiaNotification[] = [];
let hydratedContext = "";

function updateCache(item: HeritiaNotification): HeritiaNotification {
  cache = replaceById(cache, item);
  emitDataEvent(EVENT_NAME);
  return item;
}

export const notificationService = {
  listFor(
    userId: string,
    workspaceIds: readonly string[],
  ): readonly HeritiaNotification[] {
    return cache
      .filter((item) => item.targetUserId === userId
        || (item.targetUserId === "*" && workspaceIds.includes(item.workspaceId)))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async refresh(
    userId: string,
    workspaceIds: readonly string[],
    announceNew = false,
  ): Promise<readonly HeritiaNotification[]> {
    const contextKey = `${userId}:${workspaceIds.join(",")}`;
    const knownIds = new Set(cache.map((item) => item.id));
    const query = new URLSearchParams({
      userId,
      workspaceIds: workspaceIds.join(","),
      pageSize: "100",
    });
    const result = await apiRequest<PaginatedNotifications>(
      `/admin/notifications?${query}`,
    );
    const hasNewUnreadNotification = hydratedContext === contextKey
      && announceNew
      && result.items.some((item) => !item.read && !knownIds.has(item.id));
    cache = result.items;
    hydratedContext = contextKey;
    emitDataEvent(EVENT_NAME);
    if (hasNewUnreadNotification) {
      notificationSoundService.playNotification();
    }
    return cache;
  },

  async mark(
    id: string,
    read: boolean,
    userId?: string,
  ): Promise<HeritiaNotification> {
    const targetUserId = userId
      ?? cache.find((item) => item.id === id)?.targetUserId;
    if (!targetUserId || targetUserId === "*") {
      throw new Error("Le destinataire de la notification est introuvable.");
    }
    const item = await apiRequest<HeritiaNotification>(
      `/admin/notifications/${id}`,
      {
        method: "PATCH",
        body: { userId: targetUserId, read },
        confirmationHandled: true,
      },
    );
    return updateCache(item);
  },

  async markAll(
    userId: string,
    workspaceIds: readonly string[],
  ): Promise<void> {
    await apiRequest<{ updated: boolean }>("/admin/notifications/mark-all", {
      method: "POST",
      body: { userId, workspaceIds },
      confirmationHandled: true,
    });
    cache = cache.map((item) => item.targetUserId === userId
      || (item.targetUserId === "*" && workspaceIds.includes(item.workspaceId))
      ? { ...item, read: true }
      : item);
    emitDataEvent(EVENT_NAME);
  },
};
