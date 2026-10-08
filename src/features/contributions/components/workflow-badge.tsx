import type { ContentWorkflowStatus } from "@/shared/types";
import { Badge, type BadgeProps } from "@/shared/components/ui/badge";

const statusConfig: Record<
  ContentWorkflowStatus,
  { label: string; variant: BadgeProps["variant"] }
> = {
  DRAFT: { label: "Draft", variant: "neutral" },
  SUBMITTED: { label: "Submitted", variant: "info" },
  UNDER_REVIEW: { label: "Under review", variant: "warning" },
  APPROVED: { label: "Approved", variant: "success" },
  PUBLISHED: { label: "Published", variant: "primary" },
  REVISION_REQUIRED: { label: "Revision required", variant: "warning" },
  REJECTED: { label: "Rejected", variant: "destructive" },
  ARCHIVED: { label: "Archived", variant: "outline" },
};

export function WorkflowBadge({ status }: { status: ContentWorkflowStatus }) {
  const config = statusConfig[status];
  return (
    <Badge variant={config.variant}>
      <span className="mr-1.5 size-1.5 rounded-full bg-current opacity-70" />
      {config.label}
    </Badge>
  );
}
