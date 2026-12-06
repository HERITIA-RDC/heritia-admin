import type { ActivityEvent } from "@/features/governance/types";
import { apiRequest } from "@/services/api/api-client";
import { emitDataEvent } from "@/services/api/cache";

interface PaginatedActivity {
  items: readonly ActivityEvent[];
}

const EVENT_NAME = "heritia:activity-updated";
let cache: readonly ActivityEvent[] = [];

export const activityService = {
  list(workspaceIds?: readonly string[]): readonly ActivityEvent[] {
    return [...(workspaceIds
      ? cache.filter((item) => workspaceIds.includes(item.workspaceId))
      : cache)]
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  },

  async refresh(
    workspaceIds?: readonly string[],
  ): Promise<readonly ActivityEvent[]> {
    const query = new URLSearchParams({ pageSize: "100" });
    if (workspaceIds?.length) {
      query.set("workspaceIds", workspaceIds.join(","));
    }
    const result = await apiRequest<PaginatedActivity>(
      `/admin/activity?${query}`,
    );
    cache = result.items;
    emitDataEvent(EVENT_NAME);
    return cache;
  },
};
