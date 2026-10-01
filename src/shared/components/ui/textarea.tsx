import type { ComponentProps } from "react";
import { cn } from "@/shared/utils/cn";
export function Textarea({ className, ...props }: ComponentProps<"textarea">) { return <textarea className={cn("min-h-24 w-full resize-y rounded-lg border border-input bg-card px-3 py-2 text-sm shadow-sm transition placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/15 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 aria-invalid:border-destructive", className)} {...props} />; }
