import type {
  HeritiaNotification,
  NotificationCategory,
} from "@/features/notifications/types";
import { apiRequest } from "@/services/api/api-client";
import { emitDataEvent, replaceById } from "@/services/api/cache";

interface PaginatedNotifications {
  items: readonly HeritiaNotification[];
}

const EVENT_NAME = "heritia:notifications-updated";
let cache: readonly HeritiaNotification[] = [];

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
  ): Promise<readonly HeritiaNotification[]> {
    const query = new URLSearchParams({
      userId,
      workspaceIds: workspaceIds.join(","),
      pageSize: "100",
    });
    const result = await apiRequest<PaginatedNotifications>(
      `/admin/notifications?${query}`,
    );
    cache = result.items;
    emitDataEvent(EVENT_NAME);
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
    });
    cache = cache.map((item) => item.targetUserId === userId
      || (item.targetUserId === "*" && workspaceIds.includes(item.workspaceId))
      ? { ...item, read: true }
      : item);
    emitDataEvent(EVENT_NAME);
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
  }): null {
    // Les modules encore simulés ne créent plus de fausse notification locale.
    void input;
    return null;
  },
};
