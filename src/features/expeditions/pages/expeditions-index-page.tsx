import { CheckCheck, Compass, Eye, Flag, MapPin, Pencil, Plus, Search, Send, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getWorkspaceHome } from "@/app/router/workspace-routing";
import { useAuth } from "@/features/authentication/use-auth";
import type { WorkflowActor } from "@/features/content-governance/types";
import { WorkflowBadge } from "@/features/contributions/components/workflow-badge";
import type { Expedition } from "@/features/expeditions/types";
import { expeditionService } from "@/services/expeditions/expedition.service";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { notifySuccess } from "@/shared/components/feedback/notifications";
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
  function transition(item: Expedition, status: Expedition["status"]) { expeditionService.transition(item.id, status, actor); notifySuccess("Expedition updated", `Status changed to ${status.replaceAll("_", " ").toLowerCase()}.`); }

  return <div className="space-y-6">
    <PageHeader eyebrow={isPlatform ? "Global journeys and validation" : "Workspace journeys"} title="Expeditions" description={isPlatform ? "Create global HERITIA journeys and validate expeditions submitted by institutions and communities." : "Design, preview, and submit immersive journeys. Official publication remains centrally controlled when required."} actions={canCreate ? <Button onClick={() => navigate(`${basePath}/expeditions/new`)}><Plus /> New expedition</Button> : undefined} />
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Expeditions" value={visible.length} icon={Compass} /><Metric label="Awaiting validation" value={visible.filter((item) => ["SUBMITTED", "UNDER_REVIEW"].includes(item.status)).length} icon={Flag} /><Metric label="Participants" value={visible.reduce((sum, item) => sum + item.participants.length, 0)} icon={Users} /><Metric label="Journey steps" value={visible.reduce((sum, item) => sum + item.steps.length, 0)} icon={MapPin} /></section>
    <div className="relative"><Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={query} onChange={(event) => setQuery(event.target.value)} className="pl-9" placeholder="Search expeditions, locations, or organizers" aria-label="Search expeditions" /></div>
    {visible.length ? <div className="grid gap-4 xl:grid-cols-2">{visible.map((item) => {
      const canEdit = item.provenance.workspaceId === actor.workspaceId && ["DRAFT", "REVISION_REQUIRED"].includes(item.status);
      return <Card key={item.id} className="overflow-hidden transition-colors hover:border-primary/30"><div className="flex items-center justify-between border-b bg-primary/5 px-5 py-3"><Badge variant="outline">{item.difficulty}</Badge><span className="text-xs font-medium text-muted-foreground">{item.mode}</span></div><CardContent className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-wide text-primary">{item.category}</p><h2 className="mt-2 text-lg font-semibold">{item.title}</h2><p className="mt-1 text-sm text-muted-foreground">{item.subtitle}</p></div><WorkflowBadge status={item.status} /></div>
        <div className="grid grid-cols-3 gap-2 text-center"><MiniStat label="Steps" value={item.steps.length} /><MiniStat label="Places" value={item.participantLimit} /><MiniStat label="Points" value={item.reward.points} /></div>
        <div className="rounded-xl border bg-muted/30 p-3 text-xs leading-5 text-muted-foreground">Source: <span className="font-semibold text-foreground">{item.provenance.sourceName}</span> · Organizer: {item.organizer}</div>
        <div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={() => navigate(`${basePath}/expeditions/${item.id}`)}><Eye /> View journey</Button>{canEdit ? <Button variant="outline" size="sm" onClick={() => navigate(`${basePath}/expeditions/${item.id}/edit`)}><Pencil /> Edit</Button> : null}{canEdit && item.status === "DRAFT" ? <Button size="sm" onClick={() => transition(item, "SUBMITTED")}><Send /> Submit</Button> : null}{isPlatform && item.status === "SUBMITTED" ? <Button size="sm" onClick={() => transition(item, "UNDER_REVIEW")}>Start review</Button> : null}{isPlatform && item.status === "UNDER_REVIEW" ? <Button size="sm" onClick={() => transition(item, "APPROVED")}><CheckCheck /> Approve</Button> : null}{isPlatform && item.status === "APPROVED" ? <Button size="sm" onClick={() => transition(item, "PUBLISHED")}><Send /> Publish</Button> : null}</div>
      </CardContent></Card>;
    })}</div> : <EmptyState icon={Compass} title="No expeditions found" description="Create a journey or adjust your search." action={canCreate ? <Button onClick={() => navigate(`${basePath}/expeditions/new`)}><Plus /> New expedition</Button> : undefined} />}
  </div>;
}

function Metric({ label, value, icon: Icon }: { label: string; value: number; icon: typeof Compass }) { return <div className="rounded-xl border bg-card p-4"><div className="flex items-center justify-between"><p className="text-sm font-medium text-muted-foreground">{label}</p><Icon className="size-4 text-primary" /></div><p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p></div>; }
function MiniStat({ label, value }: { label: string; value: number }) { return <div className="rounded-lg border bg-muted/20 px-2 py-3"><p className="text-base font-semibold">{value}</p><p className="mt-1 text-[11px] text-muted-foreground">{label}</p></div>; }

