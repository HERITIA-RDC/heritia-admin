import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/shared/components/ui/card";
import { cn } from "@/shared/utils/cn";
interface StatCardProps { label: string; value: string; detail?: string; trend?: "up" | "down"; icon: LucideIcon; }
export function StatCard({ label, value, detail, trend, icon: Icon }: StatCardProps) { return <Card><CardContent className="flex items-start justify-between p-5"><div><p className="text-sm text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>{detail ? <p className={cn("mt-2 flex items-center gap-1 text-xs", trend === "down" ? "text-destructive" : "text-success")}>{trend === "down" ? <ArrowDownRight className="size-3" /> : <ArrowUpRight className="size-3" />}{detail}</p> : null}</div><span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary"><Icon className="size-5" /></span></CardContent></Card>; }
