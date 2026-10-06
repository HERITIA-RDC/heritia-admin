import type {
  Contribution,
  ContributionDraftInput,
  WorkflowEvent,
} from "@/features/contributions/types";
import { contributionMocks } from "@/mocks/contributions.mock";
import { storageService } from "@/services/storage/storage.service";
import type { ContentWorkflowStatus } from "@/shared/types";

const STORAGE_KEY = "contributions:v2";

// Le service isole le stockage temporaire afin que les pages restent indépendantes de localStorage.
function readAll(): readonly Contribution[] {
  return storageService.read<readonly Contribution[]>(STORAGE_KEY)
    ?? contributionMocks;
}

function writeAll(contributions: readonly Contribution[]) {
  storageService.write(STORAGE_KEY, contributions);
  window.dispatchEvent(new CustomEvent("heritia:contributions-updated"));
}

function workflowEvent(
  action: string,
  actor: string,
  comment?: string,
): WorkflowEvent {
  return {
    id: `evt-${crypto.randomUUID()}`,
    action,
    actor,
    timestamp: new Date().toISOString(),
    comment,
  };
}

export const contributionService = {
  list() {
    return readAll();
  },

  get(id: string) {
    return readAll().find((item) => item.id === id) ?? null;
  },

  create(
    input: ContributionDraftInput,
    context: {
      contributorId: string;
      contributorName: string;
      institution: string;
      workspaceId: string;
      workspaceName: string;
    },
  ) {
    const now = new Date().toISOString();
    const contribution: Contribution = {
      id: `contrib-${crypto.randomUUID()}`,
      ...input,
      ...context,
      status: "DRAFT",
      priority: "NORMAL",
      createdAt: now,
      updatedAt: now,
      history: [workflowEvent("Créé", context.contributorName)],
    };
    writeAll([contribution, ...readAll()]);
    return contribution;
  },

  update(id: string, input: ContributionDraftInput, actor: string) {
    let updated: Contribution | null = null;
    writeAll(readAll().map((item) => {
      if (item.id !== id) return item;
      updated = {
        ...item,
        ...input,
        updatedAt: new Date().toISOString(),
        history: [...item.history, workflowEvent("Modifié", actor)],
      };
      return updated;
    }));
    return updated;
  },

  transition(
    id: string,
    status: ContentWorkflowStatus,
    actor: string,
    action: string,
    comment?: string,
  ) {
    // Approve et Publish restent deux transitions distinctes, même pour HERITIA Admin.
    let updated: Contribution | null = null;
    const now = new Date().toISOString();
    writeAll(readAll().map((item) => {
      if (item.id !== id) return item;
      updated = {
        ...item,
        status,
        reviewer: ["UNDER_REVIEW", "APPROVED", "PUBLISHED"].includes(status)
          ? actor
          : item.reviewer,
        submittedAt: status === "SUBMITTED" ? now : item.submittedAt,
        updatedAt: now,
        history: [
          ...item.history,
          workflowEvent(action, actor, comment),
        ],
      };
      return updated;
    }));
    return updated;
  },

  archive(id: string, actor: string) {
    // Une archive conserve le statut précédent et l'historique ; elle ne supprime aucune donnée.
    const current = this.get(id);
    if (!current) return null;
    let archived: Contribution | null = null;
    const now = new Date().toISOString();
    writeAll(readAll().map((item) => {
      if (item.id !== id) return item;
      archived = {
        ...item,
        archivedFromStatus: item.status,
        status: "ARCHIVED",
        updatedAt: now,
        history: [...item.history, workflowEvent("Archivé", actor)],
      };
      return archived;
    }));
    return archived;
  },

  restore(id: string, actor: string) {
    const current = this.get(id);
    if (!current || current.status !== "ARCHIVED") return null;
    return this.transition(
      id,
      current.archivedFromStatus ?? "DRAFT",
      actor,
      "Restauré",
    );
  },

  reset() {
    writeAll(contributionMocks);
  },
};
