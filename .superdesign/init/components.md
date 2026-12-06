# Shared UI primitives

Framework: React 19 + TypeScript, Tailwind CSS v4, Radix UI, shadcn-style local primitives, Lucide icons.

## `src/shared/components/ui/card.tsx`

Reusable bordered surface and its sections.

```tsx
import type { ComponentProps } from "react";
import { cn } from "@/shared/utils/cn";
export function Card({ className, ...props }: ComponentProps<"div">) { return <div className={cn("rounded-2xl border bg-card text-card-foreground shadow-[var(--shadow-card)]", className)} {...props} />; }
export function CardHeader({ className, ...props }: ComponentProps<"div">) { return <div className={cn("p-5 pb-3", className)} {...props} />; }
export function CardTitle({ className, ...props }: ComponentProps<"h3">) { return <h3 className={cn("text-base font-semibold tracking-tight", className)} {...props} />; }
export function CardDescription({ className, ...props }: ComponentProps<"p">) { return <p className={cn("mt-1 text-sm leading-6 text-muted-foreground", className)} {...props} />; }
export function CardContent({ className, ...props }: ComponentProps<"div">) { return <div className={cn("p-5 pt-2", className)} {...props} />; }
export function CardFooter({ className, ...props }: ComponentProps<"div">) { return <div className={cn("flex items-center gap-2 p-5 pt-2", className)} {...props} />; }
```

## `src/shared/components/ui/input.tsx`

```tsx
import type { ComponentProps } from "react";
import { cn } from "@/shared/utils/cn";
export function Input({ className, type, ...props }: ComponentProps<"input">) { return <input type={type} className={cn("h-10 w-full rounded-lg border border-input bg-card px-3 text-sm shadow-sm transition placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/15 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/12", className)} {...props} />; }
```

## `src/shared/components/ui/button.tsx`

```tsx
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Slot } from "radix-ui";
import { Loader } from "@/shared/components/feedback/loader";
import { cn } from "@/shared/utils/cn";
export const buttonVariants = cva(["relative inline-flex shrink-0 items-center justify-center gap-2", "rounded-lg font-semibold", "transition-[background,color,border-color,box-shadow,transform] duration-150", "focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/25", "disabled:pointer-events-none disabled:opacity-45 active:translate-y-px", "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0"], { variants: { variant: { primary: "bg-primary text-primary-foreground shadow-sm hover:bg-[#125c31]", secondary: "bg-secondary text-secondary-foreground hover:bg-[#dcebdd]", outline: "border border-border bg-card text-foreground shadow-sm hover:border-primary/35 hover:bg-secondary/55", ghost: "text-foreground hover:bg-muted", destructive: "bg-destructive text-white shadow-sm hover:bg-[#961d14]", link: "h-auto rounded-none p-0 text-primary underline-offset-4 hover:underline" }, size: { sm: "h-8 px-3 text-xs", md: "h-10 px-4 text-sm", lg: "h-11 px-5 text-sm", icon: "size-10" } }, defaultVariants: { variant: "primary", size: "md" } });
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> { asChild?: boolean; loading?: boolean; loadingLabel?: ReactNode; }
export function Button({ className, variant, size, asChild = false, loading = false, loadingLabel, children, disabled, ...props }: ButtonProps) { const Component = asChild ? Slot.Root : "button"; if (asChild) return <Component className={cn(buttonVariants({ variant, size }), className)} {...props}>{children}</Component>; return <Component className={cn(buttonVariants({ variant, size }), loading && "disabled:opacity-100", className)} disabled={disabled || loading} aria-busy={loading || undefined} {...props}><span className={cn("inline-flex items-center justify-center gap-2", loading && "invisible")}>{children}</span>{loading && <span className="absolute inset-0 inline-flex items-center justify-center gap-2 px-3"><Loader variant="button" label="Action en cours" />{loadingLabel ?? children}</span>}</Component>; }
```

## `src/shared/components/navigation/page-header.tsx`

```tsx
import type { ReactNode } from "react";
interface PageHeaderProps { eyebrow?: string; title: string; description?: string; actions?: ReactNode; }
export function PageHeader({ eyebrow, title, description, actions }: PageHeaderProps) { return <header className="flex flex-col gap-5 border-b pb-6 sm:flex-row sm:items-end sm:justify-between"><div className="max-w-3xl">{eyebrow ? <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">{eyebrow}</p> : null}<h1 className="mt-2 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">{title}</h1>{description ? <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">{description}</p> : null}</div>{actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}</header>; }
```

## `src/shared/components/data-display/stat-card.tsx`

```tsx
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/shared/components/ui/card";
import { cn } from "@/shared/utils/cn";
interface StatCardProps { label: string; value: string; detail?: string; trend?: "up" | "down"; icon: LucideIcon; }
export function StatCard({ label, value, detail, trend, icon: Icon }: StatCardProps) { return <Card><CardContent className="flex items-start justify-between p-5"><div><p className="text-sm text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>{detail ? <p className={cn("mt-2 flex items-center gap-1 text-xs", trend === "down" ? "text-destructive" : "text-success")}>{trend === "down" ? <ArrowDownRight className="size-3" /> : <ArrowUpRight className="size-3" />}{detail}</p> : null}</div><span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary"><Icon className="size-5" /></span></CardContent></Card>; }
```
