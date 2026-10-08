import type { Permission } from "@/shared/types";
import type { WorkspaceType } from "@/shared/types/workspace.types";

export type ContentSourceType =
  | "HERITIA"
  | "INSTITUTION"
  | "EXPERT"
  | "COMMUNITY"
  | "USER";

export interface ContentProvenance {
  sourceType: ContentSourceType;
  sourceId: string;
  sourceName: string;
  authorId: string;
  authorName: string;
  workspaceId: string;
  workspaceName: string;
  institutionId?: string;
  institutionName?: string;
  createdById: string;
  createdByName: string;
  submittedById?: string;
  submittedByName?: string;
  submittedAt?: string;
}

export interface OfficialPublication {
  publisherId: "heritia";
  publisherName: "HERITIA";
  validatedById: string;
  validatedByName: string;
  validatedAt: string;
  publishedById: string;
  publishedByName: string;
  publishedAt: string;
  visibleOnWeb: true;
}

export interface WorkflowActor {
  userId: string;
  name: string;
  workspaceId: string;
  workspaceName: string;
  workspaceType: WorkspaceType;
  permissions: readonly Permission[];
}

export function sourceTypeForWorkspace(
  workspaceType: WorkspaceType,
): ContentSourceType {
  if (workspaceType === "HERITIA") return "HERITIA";
  if (workspaceType === "EXPERT") return "EXPERT";
  if (workspaceType === "COMMUNITY") return "COMMUNITY";
  return "INSTITUTION";
}
