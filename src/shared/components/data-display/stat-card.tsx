import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/shared/components/ui/card";
import { cn } from "@/shared/utils/cn";
interface StatCardProps { label: string; value: string; detail?: string; trend?: "up" | "down"; tone?: "primary" | "neutral" | "warning" | "info"; icon: LucideIcon; }
const toneStyles = {
  primary: "bg-secondary text-primary",
  neutral: "bg-muted text-muted-foreground",
  warning: "bg-warning/10 text-warning",
  info: "bg-info/10 text-info",
} as const;
export function StatCard({ label, value, detail, trend, tone = "primary", icon: Icon }: StatCardProps) { return <Card className="transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-primary/15 hover:shadow-[var(--shadow-md)]"><CardContent className="flex items-start justify-between p-5"><div><p className="text-sm text-muted-foreground">{label}</p><p className="mt-3 text-2xl font-semibold tracking-tight">{value}</p>{detail ? <p className={cn("mt-1.5 flex items-center gap-1 text-xs", trend === "down" ? "text-warning" : "text-success")}>{trend === "down" ? <ArrowDownRight className="size-3" /> : <ArrowUpRight className="size-3" />}{detail}</p> : null}</div><span className={cn("grid size-9 place-items-center rounded-lg", toneStyles[tone])}><Icon className="size-4.5" /></span></CardContent></Card>; }
