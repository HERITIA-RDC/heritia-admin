import { Check } from "lucide-react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/shared/utils/cn";
export function Checkbox({ className, ...props }: ComponentProps<typeof CheckboxPrimitive.Root>) { return <CheckboxPrimitive.Root className={cn("peer flex size-4 shrink-0 items-center justify-center rounded border border-input bg-card shadow-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/20 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-white disabled:opacity-50", className)} {...props}><CheckboxPrimitive.Indicator><Check className="size-3" /></CheckboxPrimitive.Indicator></CheckboxPrimitive.Root>; }
