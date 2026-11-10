import type {
  Community,
  CommunityChallenge,
} from "@/features/communities/types";
import {
  apiRequest,
  requireApiActor,
} from "@/services/api/api-client";
import { emitDataEvent, replaceById } from "@/services/api/cache";

interface PaginatedCommunities {
  items: readonly Community[];
}

const EVENT_NAME = "heritia:communities-updated";
let cache: readonly Community[] = [];

function updateCache(community: Community): Community {
  cache = replaceById(cache, community);
  emitDataEvent(EVENT_NAME);
  return community;
}

export const communityService = {
  list(workspaceId?: string): readonly Community[] {
    return workspaceId
      ? cache.filter((community) => community.id === workspaceId)
      : cache;
  },

  get(id: string): Community | null {
    return cache.find((community) => community.id === id) ?? null;
  },

  async refresh(workspaceId?: string): Promise<readonly Community[]> {
    const query = new URLSearchParams({ pageSize: "100" });
    if (workspaceId) query.set("workspaceId", workspaceId);
    const result = await apiRequest<PaginatedCommunities>(
      `/admin/communities?${query}`,
    );
    cache = result.items;
    emitDataEvent(EVENT_NAME);
    return cache;
  },

  async createChallenge(
    communityId: string,
    input: Pick<CommunityChallenge, "title" | "description" | "audience">,
  ): Promise<Community> {
    const community = await apiRequest<Community>(
      `/admin/communities/${communityId}/challenges`,
      {
        method: "POST",
        body: { data: input, actor: requireApiActor() },
      },
    );
    return updateCache(community);
  },
};
