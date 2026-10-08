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
  DRAFT: "Draft",
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under review",
  APPROVED: "Approved",
  PUBLISHED: "Published",
  REVISION_REQUIRED: "Revision required",
  REJECTED: "Rejected",
  ARCHIVED: "Archived",
} as const satisfies Record<ContentWorkflowStatus, string>;

export const VERIFICATION_WORKFLOW_STATUS_LABELS = {
  PENDING_REVIEW: "Pending review",
  VERIFIED: "Verified",
  REVISION_REQUIRED: "Revision required",
  REJECTED: "Rejected",
} as const satisfies Record<VerificationWorkflowStatus, string>;
