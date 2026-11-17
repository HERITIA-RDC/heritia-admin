import type {
  Contribution,
  ContributionDraftInput,
} from "@/features/contributions/types";
import type { WorkflowActor } from "@/features/content-governance/types";
import {
  apiRequest,
  requireApiActor,
} from "@/services/api/api-client";
import {
  emitDataEvent,
  replaceById,
} from "@/services/api/cache";
import type { ContentWorkflowStatus } from "@/shared/types";
import type { WorkspaceType } from "@/shared/types/workspace.types";

interface PaginatedContributions {
  items: readonly Contribution[];
}

const EVENT_NAME = "heritia:contributions-updated";
let cache: readonly Contribution[] = [];

function updateCache(item: Contribution): Contribution {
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

export const contributionService = {
  list(): readonly Contribution[] {
    return cache;
  },

  get(id: string): Contribution | null {
    return cache.find((item) => item.id === id) ?? null;
  },

  async refresh(workspaceId?: string): Promise<readonly Contribution[]> {
    const query = new URLSearchParams({ pageSize: "100" });
    if (workspaceId) query.set("workspaceId", workspaceId);
    const result = await apiRequest<PaginatedContributions>(
      `/admin/contributions?${query}`,
    );
    cache = result.items;
    emitDataEvent(EVENT_NAME);
    return cache;
  },

  async refreshOne(id: string): Promise<Contribution> {
    const item = await apiRequest<Contribution>(`/admin/contributions/${id}`);
    return updateCache(item);
  },

  async create(
    input: ContributionDraftInput,
    context: {
      contributorId: string;
      contributorName: string;
      institution: string;
      workspaceId: string;
      workspaceName: string;
      workspaceType: WorkspaceType;
    },
  ): Promise<Contribution> {
    void context;
    const item = await apiRequest<Contribution>("/admin/contributions", {
      method: "POST",
      body: {
        data: input,
        actor: requireApiActor(),
      },
    });
    return updateCache(item);
  },

  async update(
    id: string,
    input: ContributionDraftInput,
    actor: WorkflowActor,
  ): Promise<Contribution> {
    void actor;
    const current = this.get(id);
    const item = await apiRequest<Contribution>(`/admin/contributions/${id}`, {
      method: "PATCH",
      body: {
        data: input,
        actor: requireApiActor(),
        version: current?.version ?? 1,
      },
    });
    return updateCache(item);
  },

  async transition(
    id: string,
    status: ContentWorkflowStatus,
    actor: WorkflowActor,
    _action: string,
    comment?: string,
    confirmationHandled = false,
  ): Promise<Contribution> {
    void actor;
    const path = transitionPath(status);
    if (!path) {
      throw new Error(`La transition vers ${status} n'est pas disponible.`);
    }
    const current = this.get(id);
    const item = await apiRequest<Contribution>(
      `/admin/contributions/${id}/${path}`,
      {
        method: "POST",
        confirmationHandled,
        body: {
          actor: requireApiActor(),
          comment,
          version: current?.version,
        },
      },
    );
    return updateCache(item);
  },

  archive(id: string, actor: WorkflowActor, confirmationHandled = false): Promise<Contribution> {
    return this.transition(id, "ARCHIVED", actor, "Archivée", undefined, confirmationHandled);
  },

  async restore(id: string, actor: WorkflowActor): Promise<Contribution> {
    void actor;
    const current = this.get(id);
    const item = await apiRequest<Contribution>(
      `/admin/contributions/${id}/restore`,
      {
        method: "POST",
        body: {
          actor: requireApiActor(),
          version: current?.version,
        },
      },
    );
    return updateCache(item);
  },

  async moveToTrash(id: string): Promise<{ trashed: true; trashId: string }> {
    const current = this.get(id);
    const result = await apiRequest<{ trashed: true; trashId: string }>(
      `/admin/contributions/${id}`,
      {
        method: "DELETE",
        body: { version: current?.version },
        confirmationHandled: true,
      },
    );
    cache = cache.filter((item) => item.id !== id);
    emitDataEvent(EVENT_NAME);
    return result;
  },
};
