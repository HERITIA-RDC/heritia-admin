import type { ContentWorkflowStatus } from "@/shared/types";
import type {
  ContentProvenance,
  OfficialPublication,
} from "@/features/content-governance/types";

export type ContributionType =
  | "ARTICLE"
  | "MUSEUM_OBJECT"
  | "RESEARCH"
  | "EDUCATIONAL_RESOURCE"
  | "PARK_OBSERVATION"
  | "HERITAGE_RECORD"
  | "STORY"
  | "ARCHIVE"
  | "NATURAL_HERITAGE"
  | "EXPEDITION"
  | "COMMUNITY_CONTRIBUTION"
  | "EVENT"
  | "MULTIMEDIA_REPORT";

export type ContentImpact =
  | "LOCAL"
  | "INSTITUTIONAL"
  | "REGIONAL"
  | "NATIONAL"
  | "GLOBAL";

export type HeritiaRelationType =
  | "EXPLORER"
  | "CHRONOLOGY"
  | "MUSEUM"
  | "PARK"
  | "MAP"
  | "EXPEDITION"
  | "QUIZ"
  | "COMMUNITY"
  | "GUARDIAN"
  | "PASSPORT"
  | "BADGE";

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
  actorId?: string;
  workspaceId?: string;
  timestamp: string;
  comment?: string;
}

export interface CentralValidation {
  validatedById: string;
  validatedByName: string;
  validatedAt: string;
}

export interface Contribution {
  id: string;
  title: string;
  subtitle: string;
  slug: string;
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
  language: string;
  impact: ContentImpact;
  relations: readonly HeritiaRelationType[];
  quizEnabled: boolean;
  expeditionEnabled: boolean;
  permanent: boolean;
  publishAt?: string;
  expireAt?: string;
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
  version?: number;
  submittedAt?: string;
  provenance: ContentProvenance;
  centralValidation?: CentralValidation;
  officialPublication?: OfficialPublication;
  archivedFromStatus?: ContentWorkflowStatus;
  history: readonly WorkflowEvent[];
}

export interface ContributionDraftInput {
  title: string;
  subtitle: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  type: ContributionType;
  category: string;
  subcategory: string;
  location: string;
  period: string;
  contentDate: string;
  language: string;
  impact: ContentImpact;
  relations: readonly HeritiaRelationType[];
  quizEnabled: boolean;
  expeditionEnabled: boolean;
  permanent: boolean;
  publishAt?: string;
  expireAt?: string;
  tags: readonly string[];
  references: readonly string[];
  sources: readonly string[];
  links: readonly ExternalLink[];
  media: readonly MediaItem[];
  internalNotes: string;
}
