import type { ContentWorkflowStatus } from "@/shared/types";
import { Badge, type BadgeProps } from "@/shared/components/ui/badge";

const statusConfig: Record<
  ContentWorkflowStatus,
  { label: string; variant: BadgeProps["variant"] }
> = {
  DRAFT: { label: "Brouillon", variant: "neutral" },
  SUBMITTED: { label: "Soumis", variant: "info" },
  UNDER_REVIEW: { label: "En révision", variant: "warning" },
  APPROVED: { label: "Approuvé", variant: "success" },
  PUBLISHED: { label: "Publié", variant: "primary" },
  REVISION_REQUIRED: { label: "Révision demandée", variant: "warning" },
  REJECTED: { label: "Rejeté", variant: "destructive" },
  ARCHIVED: { label: "Archivé", variant: "outline" },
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
