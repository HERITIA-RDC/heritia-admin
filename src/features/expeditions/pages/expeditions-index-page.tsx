import { Award, CalendarDays, CheckCheck, Clock3, Compass, Eye, Flag, ImageOff, MapPin, Pencil, Plus, Route, Search, Send, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getWorkspaceHome } from "@/app/router/workspace-routing";
import { useAuth } from "@/features/authentication/use-auth";
import type { WorkflowActor } from "@/features/content-governance/types";
import { WorkflowBadge } from "@/features/contributions/components/workflow-badge";
import type { Expedition } from "@/features/expeditions/types";
import { expeditionService } from "@/services/expeditions/expedition.service";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { notifyError, notifySuccess } from "@/shared/components/feedback/notifications";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { normalizeSearchText } from "@/shared/utils/normalize-search-text";

export function ExpeditionsIndexPage() {
  const { session, activeMembership } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState(expeditionService.list());
  const [query, setQuery] = useState("");
  useEffect(() => { const refresh = () => setItems(expeditionService.list()); window.addEventListener("heritia:expeditions-updated", refresh); return () => window.removeEventListener("heritia:expeditions-updated", refresh); }, []);
  const membership = activeMembership;
  const isPlatform = membership?.workspace.type === "HERITIA";
  const visible = useMemo(() => {
    if (!membership) return [];
    const scoped = isPlatform ? items : items.filter((item) => item.provenance.workspaceId === membership.workspace.id);
    const needle = normalizeSearchText(query);
    return scoped.filter((item) => !needle || normalizeSearchText(`${item.title} ${item.category} ${item.organizer} ${item.location}`).includes(needle));
  }, [isPlatform, items, membership, query]);
  if (!session || !membership) return null;
  const basePath = getWorkspaceHome(membership.workspace);
  const actor: WorkflowActor = { userId: session.user.id, name: session.user.name, workspaceId: membership.workspace.id, workspaceName: membership.workspace.name, workspaceType: membership.workspace.type, permissions: membership.permissions };
  const canCreate = membership.permissions.includes("expeditions.update");
  async function transition(item: Expedition, status: Expedition["status"]) {
    try {
      await expeditionService.transition(item.id, status, actor);
      notifySuccess("Expédition mise à jour", "Le nouveau statut est enregistré dans l’historique.");
    } catch (error) {
      notifyError("L'expédition n'a pas été mise à jour", error instanceof Error ? error.message : undefined);
    }
  }

  return <div className="space-y-6">
    <PageHeader eyebrow={isPlatform ? "Parcours globaux et validation" : "Parcours de l’espace"} title="Expéditions" description={isPlatform ? "Créez les parcours globaux HERITIA et validez les expéditions soumises par les institutions et les communautés." : "Concevez, prévisualisez et soumettez des parcours immersifs. La publication officielle reste contrôlée par HERITIA lorsqu’elle est requise."} actions={canCreate ? <Button onClick={() => navigate(`${basePath}/expeditions/new`)}><Plus /> Nouvelle expédition</Button> : undefined} />
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Expéditions" value={visible.length} icon={Compass} /><Metric label="À valider" value={visible.filter((item) => ["SUBMITTED", "UNDER_REVIEW"].includes(item.status)).length} icon={Flag} /><Metric label="Participants" value={visible.reduce((sum, item) => sum + item.participants.length, 0)} icon={Users} /><Metric label="Étapes de parcours" value={visible.reduce((sum, item) => sum + item.steps.length, 0)} icon={MapPin} /></section>
    <div className="relative"><Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={query} onChange={(event) => setQuery(event.target.value)} className="pl-9" placeholder="Rechercher une expédition, un lieu ou un organisateur" aria-label="Rechercher une expédition" /></div>
    {visible.length ? <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">{visible.map((item, index) => {
      const canEdit = item.provenance.workspaceId === actor.workspaceId && ["DRAFT", "REVISION_REQUIRED"].includes(item.status);
      return <Card key={item.id} className={`group overflow-hidden transition-colors hover:border-primary/35 ${index === 0 ? "md:col-span-2 2xl:col-span-2" : ""}`}><ExpeditionCover item={item} featured={index === 0} /><CardContent className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><p className="text-xs font-semibold uppercase tracking-wide text-primary">{item.category}</p><LifecycleBadge lifecycle={item.lifecycle} /></div><h2 className="mt-2 text-lg font-semibold">{item.title}</h2><p className="mt-1 line-clamp-2 text-sm leading-6 text-muted-foreground">{item.subtitle}</p></div><WorkflowBadge status={item.status} /></div>
        <div className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-2"><Datum icon={MapPin} value={item.location} /><Datum icon={CalendarDays} value={`${item.startDate} — ${item.endDate}`} /><Datum icon={Clock3} value={item.estimatedDuration} /><Datum icon={Users} value={`${item.participants.length}/${item.participantLimit} participants`} /></div>
        <div className="grid grid-cols-3 gap-2 text-center"><MiniStat icon={Route} label="Étapes" value={item.steps.length} /><MiniStat icon={Users} label="Places" value={item.participantLimit} /><MiniStat icon={Award} label="Points" value={item.reward.points} /></div>
        <div className="rounded-xl border bg-muted/30 p-3 text-xs leading-5 text-muted-foreground">Source : <span className="font-semibold text-foreground">{item.provenance.sourceName}</span> · Organisateur : {item.organizer}<br />Récompense : <span className="font-medium text-foreground">{item.reward.badge ?? "Aucun badge"}</span> · {modeLabels[item.mode]} · {difficultyLabels[item.difficulty]}</div>
        <div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={() => navigate(`${basePath}/expeditions/${item.id}`)}><Eye /> Voir le parcours</Button>{canEdit ? <Button variant="outline" size="sm" onClick={() => navigate(`${basePath}/expeditions/${item.id}/edit`)}><Pencil /> Modifier</Button> : null}{canEdit && item.status === "DRAFT" ? <Button size="sm" onClick={() => transition(item, "SUBMITTED")}><Send /> Soumettre</Button> : null}{isPlatform && item.status === "SUBMITTED" ? <Button size="sm" onClick={() => transition(item, "UNDER_REVIEW")}>Commencer l’examen</Button> : null}{isPlatform && item.status === "UNDER_REVIEW" ? <Button size="sm" onClick={() => transition(item, "APPROVED")}><CheckCheck /> Approuver</Button> : null}{isPlatform && item.status === "APPROVED" ? <Button size="sm" onClick={() => transition(item, "PUBLISHED")}><Send /> Publier</Button> : null}</div>
      </CardContent></Card>;
    })}</div> : <EmptyState icon={Compass} title="Aucune expédition" description="Créez un parcours ou modifiez votre recherche." action={canCreate ? <Button onClick={() => navigate(`${basePath}/expeditions/new`)}><Plus /> Nouvelle expédition</Button> : undefined} />}
  </div>;
}

function Metric({ label, value, icon: Icon }: { label: string; value: number; icon: typeof Compass }) { return <div className="rounded-xl border bg-card p-4"><div className="flex items-center justify-between"><p className="text-sm font-medium text-muted-foreground">{label}</p><Icon className="size-4 text-primary" /></div><p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p></div>; }
const difficultyLabels = { BEGINNER: "Débutant", INTERMEDIATE: "Intermédiaire", ADVANCED: "Avancé" } as const;
const modeLabels = { REMOTE: "À distance", PHYSICAL: "Sur place", HYBRID: "Hybride" } as const;
const lifecycleLabels = { UPCOMING: "À venir", IN_PROGRESS: "En cours", COMPLETED: "Terminée" } as const;

function ExpeditionCover({ item, featured }: { item: Expedition; featured: boolean }) { const [failed, setFailed] = useState(!item.coverName); return <div className={`relative overflow-hidden border-b bg-earth-soft ${featured ? "aspect-[16/6] min-h-44" : "aspect-[16/8]"}`}>{failed ? <div className="absolute inset-0 flex items-center justify-center text-earth-deep"><div className="text-center"><ImageOff className="mx-auto size-7" /><p className="mt-2 text-xs">Couverture indisponible</p></div></div> : <img src={item.coverName} alt={`Couverture de l’expédition ${item.title}`} className="h-full w-full object-cover" sizes={featured ? "(min-width: 1280px) 66vw, 100vw" : "(min-width: 768px) 50vw, 100vw"} onError={() => setFailed(true)} />}<div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-[#0B3C5D]/90 to-[#1E3A8A]/35 p-4 text-white"><div><p className="text-xs text-white/70">{item.organizer}</p><p className="mt-1 text-sm font-semibold">{item.location}</p></div><Badge variant="outline" className="border-white/35 bg-white/15 text-white">{lifecycleLabels[item.lifecycle ?? "UPCOMING"]}</Badge></div></div>; }
function LifecycleBadge({ lifecycle }: { lifecycle: Expedition["lifecycle"] }) { return <Badge variant={lifecycle === "COMPLETED" ? "success" : lifecycle === "IN_PROGRESS" ? "info" : "outline"}>{lifecycleLabels[lifecycle ?? "UPCOMING"]}</Badge>; }
function Datum({ icon: Icon, value }: { icon: typeof MapPin; value: string }) { return <span className="flex min-w-0 items-center gap-2"><Icon className="size-3.5 shrink-0 text-petrol" /><span className="truncate">{value}</span></span>; }
function MiniStat({ label, value, icon: Icon }: { label: string; value: number; icon: typeof Route }) { return <div className="rounded-lg border bg-muted/20 px-2 py-3"><Icon className="mx-auto size-3.5 text-petrol" /><p className="mt-1 text-base font-semibold">{value}</p><p className="mt-1 text-[11px] text-muted-foreground">{label}</p></div>; }

