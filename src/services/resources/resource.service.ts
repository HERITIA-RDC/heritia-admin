import type {
  FeatureDomain,
  ResourceRecord,
} from "@/features/dashboard/resource-definitions";
import {
  apiRequest,
  requireApiActor,
} from "@/services/api/api-client";
import { emitDataEvent, replaceById } from "@/services/api/cache";

interface PaginatedResources {
  items: readonly ResourceRecord[];
}

const EVENT_NAME = "heritia:resources-updated";
const caches = new Map<FeatureDomain, readonly ResourceRecord[]>();

function setCache(
  domain: FeatureDomain,
  records: readonly ResourceRecord[],
): readonly ResourceRecord[] {
  caches.set(domain, records);
  emitDataEvent(EVENT_NAME);
  return records;
}

function updateCache(
  domain: FeatureDomain,
  record: ResourceRecord,
): ResourceRecord {
  setCache(domain, replaceById(caches.get(domain) ?? [], record));
  return record;
}

export const resourceService = {
  list(domain: FeatureDomain): readonly ResourceRecord[] {
    return caches.get(domain) ?? [];
  },

  async refresh(domain: FeatureDomain): Promise<readonly ResourceRecord[]> {
    const result = await apiRequest<PaginatedResources>(
      `/admin/${domain}?pageSize=100`,
    );
    return setCache(domain, result.items);
  },

  async create(
    domain: FeatureDomain,
    input: Pick<ResourceRecord, "title" | "category" | "detail">,
  ): Promise<ResourceRecord> {
    const record = await apiRequest<ResourceRecord>(`/admin/${domain}`, {
      method: "POST",
      body: { data: input, actor: requireApiActor() },
    });
    return updateCache(domain, record);
  },

  async updateStatus(
    domain: FeatureDomain,
    id: string,
    status: ResourceRecord["status"],
    confirmationHandled = false,
  ): Promise<ResourceRecord> {
    const record = await apiRequest<ResourceRecord>(
      `/admin/${domain}/${id}/status`,
      {
        method: "PATCH",
        body: { status, actor: requireApiActor() },
        confirmationHandled,
      },
    );
    return updateCache(domain, record);
  },
};
