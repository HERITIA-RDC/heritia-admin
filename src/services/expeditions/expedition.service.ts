import type { WorkflowActor } from "@/features/content-governance/types";
import type {
  Expedition,
  ExpeditionDraftInput,
} from "@/features/expeditions/types";
import {
  apiRequest,
  requireApiActor,
} from "@/services/api/api-client";
import {
  emitDataEvent,
  replaceById,
} from "@/services/api/cache";
import type { ContentWorkflowStatus } from "@/shared/types";

interface PaginatedExpeditions {
  items: readonly Expedition[];
}

const EVENT_NAME = "heritia:expeditions-updated";
let cache: readonly Expedition[] = [];

function updateCache(item: Expedition): Expedition {
  cache = replaceById(cache, item);
  emitDataEvent(EVENT_NAME);
  return item;
}

function transitionPath(status: ContentWorkflowStatus): string {
  const paths: Readonly<Record<ContentWorkflowStatus, string>> = {
    DRAFT: "",
    SUBMITTED: "submit",
    UNDER_REVIEW: "start-review",
    REVISION_REQUIRED: "request-revision",
    APPROVED: "approve",
    PUBLISHED: "publish",
    REJECTED: "reject",
    ARCHIVED: "archive",
  };
  return paths[status];
}

export const expeditionService = {
  list(workspaceId?: string): readonly Expedition[] {
    return workspaceId
      ? cache.filter((item) => item.provenance.workspaceId === workspaceId)
      : cache;
  },

  get(id: string): Expedition | null {
    return cache.find((item) => item.id === id) ?? null;
  },

  async refresh(workspaceId?: string): Promise<readonly Expedition[]> {
    const query = new URLSearchParams({ pageSize: "100" });
    if (workspaceId) query.set("workspaceId", workspaceId);
    const result = await apiRequest<PaginatedExpeditions>(
      `/admin/expeditions?${query}`,
    );
    cache = result.items;
    emitDataEvent(EVENT_NAME);
    return cache;
  },

  async refreshOne(id: string): Promise<Expedition> {
    const item = await apiRequest<Expedition>(`/admin/expeditions/${id}`);
    return updateCache(item);
  },

  async create(
    input: ExpeditionDraftInput,
    actor: WorkflowActor,
    confirmationHandled = false,
  ): Promise<Expedition> {
    void actor;
    const item = await apiRequest<Expedition>("/admin/expeditions", {
      method: "POST",
      body: { data: input, actor: requireApiActor() },
      confirmationHandled,
    });
    return updateCache(item);
  },

  async update(
    id: string,
    input: ExpeditionDraftInput,
    actor: WorkflowActor,
    confirmationHandled = false,
  ): Promise<Expedition> {
    void actor;
    const current = this.get(id);
    const item = await apiRequest<Expedition>(`/admin/expeditions/${id}`, {
      method: "PATCH",
      body: {
        data: input,
        actor: requireApiActor(),
        version: current?.version ?? 1,
      },
      confirmationHandled,
    });
    return updateCache(item);
  },

  async transition(
    id: string,
    status: ContentWorkflowStatus,
    actor: WorkflowActor,
    comment?: string,
  ): Promise<Expedition> {
    void actor;
    const path = transitionPath(status);
    if (!path) {
      throw new Error(`La transition vers ${status} n'est pas disponible.`);
    }
    const current = this.get(id);
    const item = await apiRequest<Expedition>(
      `/admin/expeditions/${id}/${path}`,
      {
        method: "POST",
        body: {
          actor: requireApiActor(),
          comment,
          version: current?.version,
        },
      },
    );
    return updateCache(item);
  },
};
