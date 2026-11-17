import type {
  InstitutionRecord,
  InstitutionStatus,
} from "@/features/institutions/types";
import {
  apiRequest,
  requireApiActor,
} from "@/services/api/api-client";
import { emitDataEvent, replaceById } from "@/services/api/cache";

const EVENT_NAME = "heritia:institutions-updated";
let cache: readonly InstitutionRecord[] = [];

function updateCache(item: InstitutionRecord): InstitutionRecord {
  cache = replaceById(cache, item);
  emitDataEvent(EVENT_NAME);
  return item;
}

export const institutionService = {
  list(): readonly InstitutionRecord[] {
    return cache;
  },

  async refresh(): Promise<readonly InstitutionRecord[]> {
    cache = await apiRequest<readonly InstitutionRecord[]>(
      "/admin/institutions",
    );
    emitDataEvent(EVENT_NAME);
    return cache;
  },

  async updateStatus(input: {
    id: string;
    status: InstitutionStatus;
    actorId: string;
    actorName: string;
    workspaceId: string;
    workspaceName: string;
    justification: string;
  }, confirmationHandled = false): Promise<InstitutionRecord> {
    const item = await apiRequest<InstitutionRecord>(
      `/admin/institutions/${input.id}/status`,
      {
        method: "PATCH",
        confirmationHandled,
        body: {
          status: input.status,
          justification: input.justification,
          actor: requireApiActor(),
        },
      },
    );
    return updateCache(item);
  },
};
