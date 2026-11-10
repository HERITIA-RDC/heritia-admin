import type { AdminUserRecord } from "@/features/users/types";
import { apiRequest } from "@/services/api/api-client";
import { emitDataEvent } from "@/services/api/cache";

interface PaginatedUsers {
  items: readonly AdminUserRecord[];
}

const EVENT_NAME = "heritia:users-updated";
let cache: readonly AdminUserRecord[] = [];

export const userService = {
  list() {
    return cache;
  },

  async refresh(workspaceId?: string): Promise<readonly AdminUserRecord[]> {
    const query = new URLSearchParams({ pageSize: "100" });
    if (workspaceId) query.set("workspaceId", workspaceId);
    const result = await apiRequest<PaginatedUsers>(`/admin/users?${query}`);
    cache = result.items;
    emitDataEvent(EVENT_NAME);
    return cache;
  },
};
