import { UserRound } from "lucide-react";
import { cn } from "@/shared/utils/cn";
interface AvatarDisplayProps { name: string; subtitle?: string; src?: string; className?: string; }
export function AvatarDisplay({ name, subtitle, src, className }: AvatarDisplayProps) { return <div className={cn("flex items-center gap-3", className)}>{src ? <img src={src} alt="" className="size-10 rounded-full border object-cover" /> : <span className="grid size-10 place-items-center rounded-full bg-secondary text-primary"><UserRound className="size-4" /></span>}<div className="min-w-0"><p className="truncate text-sm font-semibold">{name}</p>{subtitle ? <p className="truncate text-xs text-muted-foreground">{subtitle}</p> : null}</div></div>; }
