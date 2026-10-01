import type {
  ContentStatus,
} from "@/shared/components/feedback/status-badge";

// Cette liste alimente uniquement la démonstration visuelle des badges.
// Les workflows officiels sont définis dans workflow-statuses.ts.
export const CONTENT_STATUSES: ContentStatus[] = [
  "draft",
  "submitted",
  "under_review",
  "approved",
  "published",
  "rejected",
  "archived",
  "verified",
  "pending",
  "blocked",
];
