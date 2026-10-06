import { CheckCircle2 } from "lucide-react";
import type { WorkflowEvent } from "@/features/contributions/types";
import { formatDateTime } from "@/shared/utils/date";

export function WorkflowTimeline({ events }: { events: readonly WorkflowEvent[] }) {
  return (
    <ol className="relative ml-2 space-y-5 border-l pl-6">
      {events.map((item) => (
        <li key={item.id} className="relative">
          <span className="absolute -left-[2.05rem] grid size-4 place-items-center rounded-full bg-card text-primary ring-4 ring-card">
            <CheckCircle2 className="size-4" aria-hidden="true" />
          </span>
          <p className="text-sm font-semibold">{item.action}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {formatDateTime(item.timestamp)} · {item.actor}
          </p>
          {item.comment ? (
            <p className="mt-2 rounded-lg bg-muted p-3 text-sm leading-6">
              {item.comment}
            </p>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
