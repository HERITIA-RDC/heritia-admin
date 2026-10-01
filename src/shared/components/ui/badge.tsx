import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/shared/utils/cn";
export const badgeVariants = cva("inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold leading-none", { variants: { variant: { neutral: "border-border bg-muted text-foreground", primary: "border-primary/15 bg-secondary text-secondary-foreground", success: "border-success/15 bg-success/10 text-[#11683b]", warning: "border-warning/20 bg-warning/10 text-[#8f4906]", info: "border-info/20 bg-info/10 text-[#205b7b]", destructive: "border-destructive/15 bg-destructive/10 text-destructive", outline: "border-border bg-transparent text-muted-foreground" } }, defaultVariants: { variant: "neutral" } });
export interface BadgeProps extends ComponentProps<"span">, VariantProps<typeof badgeVariants> {}
export function Badge({ className, variant, ...props }: BadgeProps) { return <span className={cn(badgeVariants({ variant }), className)} {...props} />; }
