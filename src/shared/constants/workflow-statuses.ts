import type {
  ContentWorkflowStatus,
  VerificationWorkflowStatus,
} from "@/shared/types";

export const CONTENT_WORKFLOW_STATUSES = [
  "DRAFT",
  "SUBMITTED",
  "UNDER_REVIEW",
  "APPROVED",
  "PUBLISHED",
  "REVISION_REQUIRED",
  "REJECTED",
  "ARCHIVED",
] as const satisfies readonly ContentWorkflowStatus[];

export const VERIFICATION_WORKFLOW_STATUSES = [
  "PENDING_REVIEW",
  "VERIFIED",
  "REVISION_REQUIRED",
  "REJECTED",
] as const satisfies readonly VerificationWorkflowStatus[];

// Les libellés sont séparés par workflow afin de préserver leur sens métier.
export const CONTENT_WORKFLOW_STATUS_LABELS = {
  DRAFT: "Brouillon",
  SUBMITTED: "Soumis",
  UNDER_REVIEW: "En révision",
  APPROVED: "Approuvé",
  PUBLISHED: "Publié",
  REVISION_REQUIRED: "Révision requise",
  REJECTED: "Rejeté",
  ARCHIVED: "Archivé",
} as const satisfies Record<ContentWorkflowStatus, string>;

export const VERIFICATION_WORKFLOW_STATUS_LABELS = {
  PENDING_REVIEW: "En attente de vérification",
  VERIFIED: "Vérifié",
  REVISION_REQUIRED: "Révision requise",
  REJECTED: "Rejeté",
} as const satisfies Record<VerificationWorkflowStatus, string>;
