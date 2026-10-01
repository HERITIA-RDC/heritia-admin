export type ContentWorkflowStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "PUBLISHED"
  | "REVISION_REQUIRED"
  | "REJECTED"
  | "ARCHIVED";

export type VerificationWorkflowStatus =
  | "PENDING_REVIEW"
  | "VERIFIED"
  | "REVISION_REQUIRED"
  | "REJECTED";
