import { Label as LabelPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/shared/utils/cn";
export function Label({ className, ...props }: ComponentProps<typeof LabelPrimitive.Root>) { return <LabelPrimitive.Root className={cn("text-sm font-medium text-foreground peer-disabled:opacity-50", className)} {...props} />; }
