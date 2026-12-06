import type { AdminUserRecord } from "@/features/users/types";
import { apiRequest } from "@/services/api/api-client";
import { emitDataEvent } from "@/services/api/cache";

interface PaginatedUsers {
  items: readonly AdminUserRecord[];
}

const EVENT_NAME = "heritia:users-updated";
let cache: readonly AdminUserRecord[] = [];
let messageRecipientCache: readonly AdminUserRecord[] = [];
let professionalMessageRecipientCache: readonly AdminUserRecord[] = [];

export const userService = {
  list() {
    return cache;
  },

  listMessageRecipients(): readonly AdminUserRecord[] {
    return messageRecipientCache.length ? messageRecipientCache : cache;
  },

  listProfessionalMessageRecipients(): readonly AdminUserRecord[] {
    return professionalMessageRecipientCache;
  },

  async refresh(workspaceId?: string): Promise<readonly AdminUserRecord[]> {
    const query = new URLSearchParams({ pageSize: "100" });
    if (workspaceId) query.set("workspaceId", workspaceId);
    const result = await apiRequest<PaginatedUsers>(`/admin/users?${query}`);
    cache = result.items;
    emitDataEvent(EVENT_NAME);
    return cache;
  },

  async refreshMessageRecipients(): Promise<readonly AdminUserRecord[]> {
    const query = new URLSearchParams({ pageSize: "100", messageRecipients: "1" });
    const result = await apiRequest<PaginatedUsers>(`/admin/users?${query}`);
    messageRecipientCache = result.items;
    emitDataEvent(EVENT_NAME);
    return messageRecipientCache;
  },

  async refreshProfessionalMessageRecipients(): Promise<readonly AdminUserRecord[]> {
    const result = await apiRequest<PaginatedUsers>("/admin/messages/recipients");
    professionalMessageRecipientCache = result.items;
    emitDataEvent(EVENT_NAME);
    return professionalMessageRecipientCache;
  },
};
