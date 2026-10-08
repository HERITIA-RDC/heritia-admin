import type {
  Contribution,
  ContributionDraftInput,
  WorkflowEvent,
} from "@/features/contributions/types";
import {
  sourceTypeForWorkspace,
  type WorkflowActor,
} from "@/features/content-governance/types";
import { contributionMocks } from "@/mocks/contributions.mock";
import { activityService } from "@/services/activity/activity.service";
import { notificationService } from "@/services/notifications/notification.service";
import { storageService } from "@/services/storage/storage.service";
import type { ContentWorkflowStatus } from "@/shared/types";
import type { WorkspaceType } from "@/shared/types/workspace.types";

const STORAGE_KEY = "contributions:v2";

// Le service isole le stockage temporaire afin que les pages restent indépendantes de localStorage.
function readAll(): readonly Contribution[] {
  const items = storageService.read<readonly Contribution[]>(STORAGE_KEY)
    ?? contributionMocks;
  return items.map(normalizeContribution);
}

function writeAll(contributions: readonly Contribution[]) {
  storageService.write(STORAGE_KEY, contributions);
  window.dispatchEvent(new CustomEvent("heritia:contributions-updated"));
}

function workflowEvent(
  action: string,
  actor: WorkflowActor,
  comment?: string,
): WorkflowEvent {
  return {
    id: `evt-${crypto.randomUUID()}`,
    action,
    actor: actor.name,
    actorId: actor.userId,
    workspaceId: actor.workspaceId,
    timestamp: new Date().toISOString(),
    comment,
  };
}

function inferWorkspaceType(item: Contribution): WorkspaceType {
  if (item.workspaceId === "heritia-platform") return "HERITIA";
  if (item.workspaceId.startsWith("expert-")) return "EXPERT";
  if (item.workspaceId.startsWith("community-")) return "COMMUNITY";
  if (item.workspaceId.startsWith("school-")) return "SCHOOL";
  if (item.workspaceId.startsWith("university-")) return "UNIVERSITY";
  if (item.workspaceId.startsWith("park-")) return "NATIONAL_PARK";
  return "MUSEUM";
}

function normalizeContribution(item: Contribution): Contribution {
  const workspaceType = inferWorkspaceType(item);
  return {
    ...item,
    subtitle: item.subtitle ?? "",
    slug: item.slug ?? item.title
      .toLocaleLowerCase("fr")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, ""),
    language: item.language ?? "fr",
    impact: item.impact ?? "INSTITUTIONAL",
    relations: item.relations ?? [],
    quizEnabled: item.quizEnabled ?? false,
    expeditionEnabled: item.expeditionEnabled ?? false,
    permanent: item.permanent ?? true,
    provenance: item.provenance ?? {
      sourceType: sourceTypeForWorkspace(workspaceType),
      sourceId: item.workspaceId,
      sourceName: item.institution || item.workspaceName,
      authorId: item.contributorId,
      authorName: item.contributorName,
      workspaceId: item.workspaceId,
      workspaceName: item.workspaceName,
      institutionId: workspaceType === "EXPERT" ? undefined : item.workspaceId,
      institutionName: workspaceType === "EXPERT" ? undefined : item.institution,
      createdById: item.contributorId,
      createdByName: item.contributorName,
      submittedById: item.submittedAt ? item.contributorId : undefined,
      submittedByName: item.submittedAt ? item.contributorName : undefined,
      submittedAt: item.submittedAt,
    },
  };
}

function slugify(value: string) {
  return value
    .toLocaleLowerCase("fr")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function hasPermission(actor: WorkflowActor, permission: string) {
  return actor.permissions.includes(permission as `${string}.${string}`);
}

function assertTransition(
  contribution: Contribution,
  status: ContentWorkflowStatus,
  actor: WorkflowActor,
) {
  const allowedByStatus: Readonly<Record<string, readonly ContentWorkflowStatus[]>> = {
    DRAFT: ["SUBMITTED", "ARCHIVED"],
    REVISION_REQUIRED: ["SUBMITTED", "ARCHIVED"],
    SUBMITTED: ["UNDER_REVIEW", "ARCHIVED"],
    UNDER_REVIEW: ["REVISION_REQUIRED", "REJECTED", "APPROVED", "ARCHIVED"],
    APPROVED: ["PUBLISHED", "ARCHIVED"],
    REJECTED: ["ARCHIVED"],
    PUBLISHED: ["ARCHIVED"],
    ARCHIVED: [],
  };
  if (!allowedByStatus[contribution.status]?.includes(status)) {
    throw new Error(`La transition ${contribution.status} → ${status} n’est pas autorisée.`);
  }

  if (status === "SUBMITTED") {
    const ownsSource = contribution.workspaceId === actor.workspaceId;
    if (!ownsSource || !hasPermission(actor, "articles.submit")) {
      throw new Error("Seule la source autorisée peut soumettre ce contenu.");
    }
    return;
  }

  if (status === "ARCHIVED") {
    const ownsSource = contribution.workspaceId === actor.workspaceId;
    const canArchive = hasPermission(actor, "articles.archive");
    if (!canArchive || (!ownsSource && actor.workspaceType !== "HERITIA")) {
      throw new Error("Vous ne pouvez pas archiver ce contenu.");
    }
    return;
  }

  if (actor.workspaceType !== "HERITIA") {
    throw new Error("Cette décision relève de la validation centrale HERITIA.");
  }

  const permission = status === "APPROVED"
    ? "articles.approve"
    : status === "PUBLISHED"
      ? "articles.publish"
      : "articles.review";
  if (!hasPermission(actor, permission)) {
    throw new Error(`Permission requise : ${permission}.`);
  }
}

function notificationCategory(status: ContentWorkflowStatus) {
  if (status === "SUBMITTED") return "CONTRIBUTION" as const;
  if (status === "REVISION_REQUIRED") return "REVISION_REQUIRED" as const;
  if (status === "REJECTED") return "REJECTION" as const;
  if (status === "APPROVED") return "APPROVAL" as const;
  if (status === "PUBLISHED") return "PUBLICATION" as const;
  return "REVIEW" as const;
}

function contributorPath(item: Contribution) {
  if (item.workspaceId.startsWith("expert-")) return "/expert/contributions";
  if (item.workspaceId.startsWith("community-")) {
    return `/community/${item.workspaceId}/contributions`;
  }
  const prefix = item.workspaceId.startsWith("museum-")
    ? "museum"
    : item.workspaceId.startsWith("park-")
      ? "park"
      : item.workspaceId.startsWith("school-")
        ? "school"
        : "university";
  return `/${prefix}/${item.workspaceId}/contributions`;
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
      workspaceType: WorkspaceType;
    },
  ) {
    const now = new Date().toISOString();
    const contribution: Contribution = {
      id: `contrib-${crypto.randomUUID()}`,
      ...input,
      slug: input.slug || slugify(input.title),
      ...context,
      status: "DRAFT",
      priority: "NORMAL",
      createdAt: now,
      updatedAt: now,
      provenance: {
        sourceType: sourceTypeForWorkspace(context.workspaceType),
        sourceId: context.workspaceId,
        sourceName: context.workspaceType === "HERITIA"
          ? "HERITIA"
          : context.workspaceName,
        authorId: context.contributorId,
        authorName: context.contributorName,
        workspaceId: context.workspaceId,
        workspaceName: context.workspaceName,
        institutionId: ["EXPERT", "COMMUNITY"].includes(context.workspaceType)
          ? undefined
          : context.workspaceId,
        institutionName: ["EXPERT", "COMMUNITY"].includes(context.workspaceType)
          ? undefined
          : context.institution,
        createdById: context.contributorId,
        createdByName: context.contributorName,
      },
      history: [workflowEvent("Créée", {
        userId: context.contributorId,
        name: context.contributorName,
        workspaceId: context.workspaceId,
        workspaceName: context.workspaceName,
        workspaceType: context.workspaceType,
        permissions: [],
      })],
    };
    writeAll([contribution, ...readAll()]);
    activityService.record({
      actorId: context.contributorId,
      actorName: context.contributorName,
      action: "CONTENT_CREATED",
      resourceType: "contribution",
      resourceId: contribution.id,
      resourceLabel: contribution.title,
      workspaceId: context.workspaceId,
      workspaceName: context.workspaceName,
      metadata: {
        sourceType: contribution.provenance.sourceType,
        status: contribution.status,
      },
    });
    return contribution;
  },

  update(id: string, input: ContributionDraftInput, actor: WorkflowActor) {
    let updated: Contribution | null = null;
    writeAll(readAll().map((item) => {
      if (item.id !== id) return item;
      updated = {
        ...item,
        ...input,
        slug: input.slug || slugify(input.title),
        updatedAt: new Date().toISOString(),
        history: [...item.history, workflowEvent("Mise à jour", actor)],
      };
      return updated;
    }));
    return updated;
  },

  transition(
    id: string,
    status: ContentWorkflowStatus,
    actor: WorkflowActor,
    action: string,
    comment?: string,
  ) {
    // La provenance ne change jamais : HERITIA valide et publie sans usurper la source.
    const current = this.get(id);
    if (!current) return null;
    assertTransition(current, status, actor);
    let updated: Contribution | null = null;
    const now = new Date().toISOString();
    writeAll(readAll().map((item) => {
      if (item.id !== id) return item;
      const centralValidation = status === "APPROVED"
        ? {
            validatedById: actor.userId,
            validatedByName: actor.name,
            validatedAt: now,
          }
        : item.centralValidation;
      updated = {
        ...item,
        status,
        reviewer: ["UNDER_REVIEW", "APPROVED", "PUBLISHED"].includes(status)
          ? actor.name
          : item.reviewer,
        submittedAt: status === "SUBMITTED" ? now : item.submittedAt,
        provenance: status === "SUBMITTED"
          ? {
              ...item.provenance,
              submittedById: actor.userId,
              submittedByName: actor.name,
              submittedAt: now,
            }
          : item.provenance,
        centralValidation,
        officialPublication: status === "PUBLISHED" && centralValidation
          ? {
              publisherId: "heritia",
              publisherName: "HERITIA",
              ...centralValidation,
              publishedById: actor.userId,
              publishedByName: actor.name,
              publishedAt: now,
              visibleOnWeb: true,
            }
          : item.officialPublication,
        updatedAt: now,
        history: [
          ...item.history,
          workflowEvent(action, actor, comment),
        ],
      };
      return updated;
    }));
    const result = updated as Contribution | null;
    if (!result) return null;
    activityService.record({
      actorId: actor.userId,
      actorName: actor.name,
      action: `CONTENT_${status}`,
      resourceType: "contribution",
      resourceId: result.id,
      resourceLabel: result.title,
      workspaceId: actor.workspaceId,
      workspaceName: actor.workspaceName,
      metadata: {
        sourceType: result.provenance.sourceType,
        sourceName: result.provenance.sourceName,
        status,
        comment: comment ?? "",
      },
    });
    notificationService.push({
      targetUserId: status === "SUBMITTED"
        ? "demo-heritia-admin"
        : result.provenance.authorId,
      actor: actor.name,
      action: action.toLocaleLowerCase("fr"),
      resource: result.title,
      resourceId: result.id,
      resourcePath: status === "SUBMITTED"
        ? "/admin/validation"
        : contributorPath(result),
      workspaceId: result.workspaceId,
      workspaceName: result.workspaceName,
      category: notificationCategory(status),
      detail: comment || `Le statut est maintenant ${status.replaceAll("_", " ")}.`,
    });
    return result;
  },

  archive(id: string, actor: WorkflowActor) {
    // Une archive conserve le statut précédent et l'historique ; elle ne supprime aucune donnée.
    const current = this.get(id);
    if (!current) return null;
    assertTransition(current, "ARCHIVED", actor);
    let archived: Contribution | null = null;
    const now = new Date().toISOString();
    writeAll(readAll().map((item) => {
      if (item.id !== id) return item;
      archived = {
        ...item,
        archivedFromStatus: item.status,
        status: "ARCHIVED",
        updatedAt: now,
        history: [...item.history, workflowEvent("Archivée", actor)],
      };
      return archived;
    }));
    return archived;
  },

  restore(id: string, actor: WorkflowActor) {
    const current = this.get(id);
    if (!current || current.status !== "ARCHIVED") return null;
    if (!hasPermission(actor, "archives.restore")) {
      throw new Error("Permission requise : archives.restore.");
    }
    let restored: Contribution | null = null;
    const now = new Date().toISOString();
    writeAll(readAll().map((item) => {
      if (item.id !== id) return item;
      restored = {
        ...item,
        status: item.archivedFromStatus ?? "DRAFT",
        archivedFromStatus: undefined,
        updatedAt: now,
        history: [...item.history, workflowEvent("Restaurée", actor)],
      };
      return restored;
    }));
    if (restored) {
      const item = restored as Contribution;
      activityService.record({
        actorId: actor.userId,
        actorName: actor.name,
        action: "CONTENT_RESTORED",
        resourceType: "contribution",
        resourceId: item.id,
        resourceLabel: item.title,
        workspaceId: actor.workspaceId,
        workspaceName: actor.workspaceName,
        metadata: { status: item.status },
      });
    }
    return restored;
  },

  reset() {
    writeAll(contributionMocks);
  },
};
