import type { ContentWorkflowStatus } from "@/shared/types";

export type ContributionType =
  | "ARTICLE"
  | "MUSEUM_OBJECT"
  | "RESEARCH"
  | "EDUCATIONAL_RESOURCE"
  | "PARK_OBSERVATION"
  | "HERITAGE_RECORD";

export type MediaType = "IMAGE" | "DOCUMENT" | "PDF" | "VIDEO" | "AUDIO";
export type MediaStatus = "READY" | "LOCAL_PREVIEW" | "PENDING_UPLOAD";

export interface MediaItem {
  id: string;
  name: string;
  type: MediaType;
  mimeType: string;
  size: number;
  previewUrl?: string;
  status: MediaStatus;
}

export interface ExternalLink {
  id: string;
  label: string;
  url: string;
}

export interface WorkflowEvent {
  id: string;
  action: string;
  actor: string;
  timestamp: string;
  comment?: string;
}

export interface Contribution {
  id: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  type: ContributionType;
  category: string;
  subcategory: string;
  contributorId: string;
  contributorName: string;
  institution: string;
  workspaceId: string;
  workspaceName: string;
  location: string;
  period: string;
  contentDate: string;
  tags: readonly string[];
  references: readonly string[];
  sources: readonly string[];
  media: readonly MediaItem[];
  links: readonly ExternalLink[];
  internalNotes: string;
  status: ContentWorkflowStatus;
  priority: "LOW" | "NORMAL" | "HIGH" | "URGENT";
  reviewer?: string;
  createdAt: string;
  updatedAt: string;
  submittedAt?: string;
  archivedFromStatus?: ContentWorkflowStatus;
  history: readonly WorkflowEvent[];
}

export interface ContributionDraftInput {
  title: string;
  shortDescription: string;
  fullDescription: string;
  type: ContributionType;
  category: string;
  subcategory: string;
  location: string;
  period: string;
  contentDate: string;
  tags: readonly string[];
  references: readonly string[];
  sources: readonly string[];
  links: readonly ExternalLink[];
  media: readonly MediaItem[];
  internalNotes: string;
}
