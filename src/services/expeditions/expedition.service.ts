import { sourceTypeForWorkspace, type WorkflowActor } from "@/features/content-governance/types";
import type {
  Expedition,
  ExpeditionDraftInput,
} from "@/features/expeditions/types";
import { expeditionMocks } from "@/mocks/expeditions.mock";
import { activityService } from "@/services/activity/activity.service";
import { notificationService } from "@/services/notifications/notification.service";
import { storageService } from "@/services/storage/storage.service";
import type { ContentWorkflowStatus } from "@/shared/types";

const STORAGE_KEY = "expeditions:v1";

function readAll() {
  return storageService.read<readonly Expedition[]>(STORAGE_KEY)
    ?? expeditionMocks;
}

function writeAll(items: readonly Expedition[]) {
  storageService.write(STORAGE_KEY, items);
  window.dispatchEvent(new CustomEvent("heritia:expeditions-updated"));
}

export const expeditionService = {
  list(workspaceId?: string) {
    const items = readAll();
    return workspaceId
      ? items.filter((item) => item.provenance.workspaceId === workspaceId)
      : items;
  },

  get(id: string) {
    return readAll().find((item) => item.id === id) ?? null;
  },

  create(input: ExpeditionDraftInput, actor: WorkflowActor) {
    const now = new Date().toISOString();
    const expedition: Expedition = {
      id: `expedition-${crypto.randomUUID()}`,
      ...input,
      organizer: actor.workspaceType === "HERITIA"
        ? "HERITIA"
        : actor.workspaceName,
      lifecycle: "UPCOMING",
      provenance: {
        sourceType: sourceTypeForWorkspace(actor.workspaceType),
        sourceId: actor.workspaceId,
        sourceName: actor.workspaceType === "HERITIA"
          ? "HERITIA"
          : actor.workspaceName,
        authorId: actor.userId,
        authorName: actor.name,
        workspaceId: actor.workspaceId,
        workspaceName: actor.workspaceName,
        institutionId: ["HERITIA", "EXPERT", "COMMUNITY"].includes(actor.workspaceType)
          ? undefined
          : actor.workspaceId,
        institutionName: ["HERITIA", "EXPERT", "COMMUNITY"].includes(actor.workspaceType)
          ? undefined
          : actor.workspaceName,
        createdById: actor.userId,
        createdByName: actor.name,
      },
      status: "DRAFT",
      participants: [],
      createdAt: now,
      updatedAt: now,
    };
    writeAll([expedition, ...readAll()]);
    activityService.record({
      actorId: actor.userId,
      actorName: actor.name,
      action: "EXPEDITION_CREATED",
      resourceType: "expedition",
      resourceId: expedition.id,
      resourceLabel: expedition.title,
      workspaceId: actor.workspaceId,
      workspaceName: actor.workspaceName,
      metadata: { source: expedition.provenance.sourceName },
    });
    return expedition;
  },

  update(id: string, input: ExpeditionDraftInput, actor: WorkflowActor) {
    const current = readAll().find((item) => item.id === id);
    if (!current) return null;
    if (current.provenance.workspaceId !== actor.workspaceId) {
      throw new Error("Seul l’espace à l’origine de cette expédition peut la modifier.");
    }
    if (!["DRAFT", "REVISION_REQUIRED"].includes(current.status)) {
      throw new Error("Seuls un brouillon ou une expédition à réviser peuvent être modifiés.");
    }
    const updated: Expedition = { ...current, ...input, updatedAt: new Date().toISOString() };
    writeAll(readAll().map((item) => item.id === id ? updated : item));
    return updated;
  },

  transition(
    id: string,
    status: ContentWorkflowStatus,
    actor: WorkflowActor,
  ) {
    const current = readAll().find((item) => item.id === id);
    if (!current) return null;
    if (status === "SUBMITTED") {
      if (current.provenance.workspaceId !== actor.workspaceId) {
        throw new Error("Seul l’espace source peut soumettre cette expédition.");
      }
    } else if (actor.workspaceType !== "HERITIA") {
      throw new Error("La validation relève de HERITIA.");
    }
    const now = new Date().toISOString();
    let updated: Expedition | null = null;
    writeAll(readAll().map((item) => {
      if (item.id !== id) return item;
      updated = {
        ...item,
        status,
        updatedAt: now,
        provenance: status === "SUBMITTED"
          ? {
              ...item.provenance,
              submittedById: actor.userId,
              submittedByName: actor.name,
              submittedAt: now,
            }
          : item.provenance,
      };
      return updated;
    }));
    if (!updated) return null;
    const result = updated as Expedition;
    activityService.record({
      actorId: actor.userId,
      actorName: actor.name,
      action: `EXPEDITION_${status}`,
      resourceType: "expedition",
      resourceId: result.id,
      resourceLabel: result.title,
      workspaceId: actor.workspaceId,
      workspaceName: actor.workspaceName,
      metadata: { source: result.provenance.sourceName, status },
    });
    notificationService.push({
      targetUserId: status === "SUBMITTED"
        ? "demo-heritia-admin"
        : result.provenance.authorId,
      actor: actor.name,
      action: `a modifié le statut de l’expédition : ${status.replaceAll("_", " ").toLocaleLowerCase("fr")}`,
      resource: result.title,
      resourceId: result.id,
      resourcePath: status === "SUBMITTED"
        ? "/admin/expeditions"
        : undefined,
      workspaceId: result.provenance.workspaceId,
      workspaceName: result.provenance.workspaceName,
      category: "EXPEDITION",
      detail: `Source : ${result.provenance.sourceName}`,
    });
    return result;
  },
};
