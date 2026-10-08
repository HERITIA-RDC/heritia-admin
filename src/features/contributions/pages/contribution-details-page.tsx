import { ArrowLeft, Building2, CalendarDays, CheckCheck, Clock3, ExternalLink, FileText, History, Image, MapPin, MessageSquareText, Pencil, Send, ShieldCheck, UserRound, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { getWorkspaceHome } from "@/app/router/workspace-routing";
import { useAuth } from "@/features/authentication/use-auth";
import type { WorkflowActor } from "@/features/content-governance/types";
import { WorkflowBadge } from "@/features/contributions/components/workflow-badge";
import type { Contribution } from "@/features/contributions/types";
import { contributionService } from "@/services/contributions/contribution.service";
import { notifySuccess } from "@/shared/components/feedback/notifications";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Textarea } from "@/shared/components/ui/textarea";
import { formatDateTime } from "@/shared/utils/date";

type Tab = "overview" | "media" | "history" | "discussion";

export function ContributionDetailsPage() {
  const { contributionId } = useParams();
  const { session, activeMembership } = useAuth();
  const navigate = useNavigate();
  const [item, setItem] = useState<Contribution | null>(() => contributionId ? contributionService.get(contributionId) : null);
  const [tab, setTab] = useState<Tab>("overview");
  const [reviewNote, setReviewNote] = useState("");
  useEffect(() => {
    const refresh = () => setItem(contributionId ? contributionService.get(contributionId) : null);
    window.addEventListener("heritia:contributions-updated", refresh);
    return () => window.removeEventListener("heritia:contributions-updated", refresh);
  }, [contributionId]);
  if (!session || !activeMembership) return null;
  const basePath = getWorkspaceHome(activeMembership.workspace);
  if (!item) return <Navigate to={`${basePath}/contributions`} replace />;
  const actor: WorkflowActor = { userId: session.user.id, name: session.user.name, workspaceId: activeMembership.workspace.id, workspaceName: activeMembership.workspace.name, workspaceType: activeMembership.workspace.type, permissions: activeMembership.permissions };
  const isPlatform = activeMembership.workspace.type === "HERITIA";
  const ownsItem = item.workspaceId === activeMembership.workspace.id;
  const canEdit = ownsItem && ["DRAFT", "REVISION_REQUIRED"].includes(item.status) && activeMembership.permissions.includes("articles.update");

  function transition(status: Contribution["status"], action: string) {
    const updated = contributionService.transition(item!.id, status, actor, action, reviewNote.trim() || undefined);
    if (updated) setItem(updated);
    setReviewNote("");
    notifySuccess(action, `Status changed to ${status.replaceAll("_", " ").toLowerCase()}.`);
  }

  const tabs: readonly { id: Tab; label: string; icon: typeof FileText }[] = [
    { id: "overview", label: "Overview", icon: FileText }, { id: "media", label: `Media (${item.media.length})`, icon: Image }, { id: "history", label: "History", icon: History }, { id: "discussion", label: "Review notes", icon: MessageSquareText },
  ];

  return <div className="space-y-6">
    <div className="border-b pb-5">
      <Link to={`${basePath}/contributions`} className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Contributions</Link>
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><WorkflowBadge status={item.status} /><Badge variant="outline">{item.type.replaceAll("_", " ")}</Badge></div><h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">{item.title}</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{item.subtitle || item.shortDescription}</p></div><div className="flex shrink-0 flex-wrap gap-2">{canEdit ? <Button variant="outline" onClick={() => navigate(`${basePath}/contributions/${item.id}/edit`)}><Pencil /> Edit draft</Button> : null}{ownsItem && ["DRAFT", "REVISION_REQUIRED"].includes(item.status) && activeMembership.permissions.includes("articles.submit") ? <Button onClick={() => transition("SUBMITTED", item.status === "REVISION_REQUIRED" ? "Resubmitted" : "Submitted")}><Send /> Submit to HERITIA</Button> : null}</div></div>
    </div>

    <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <main className="min-w-0 space-y-5">
        <div className="flex gap-1 overflow-x-auto border-b" role="tablist" aria-label="Contribution sections">{tabs.map(({ id, label, icon: Icon }) => <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium transition-colors ${tab === id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}><Icon className="size-4" />{label}</button>)}</div>
        {tab === "overview" ? <div className="space-y-5"><Section title="Editorial content"><p className="text-base font-medium leading-7">{item.shortDescription}</p><div className="mt-4 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">{item.fullDescription}</div></Section><Section title="Classification"><dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><Datum label="Category" value={item.category} /><Datum label="Subcategory" value={item.subcategory || "—"} /><Datum label="Impact" value={item.impact} /><Datum label="Language" value={item.language.toUpperCase()} /><Datum label="Period" value={item.period || "—"} /><Datum label="Content date" value={item.contentDate || "—"} /></dl></Section><Section title="HERITIA connections"><div className="flex flex-wrap gap-2">{item.relations.length ? item.relations.map((relation) => <Badge key={relation} variant="neutral">{relation.replaceAll("_", " ")}</Badge>) : <span className="text-sm text-muted-foreground">No ecosystem connections selected.</span>}</div></Section><Section title="Sources and references"><div className="grid gap-6 md:grid-cols-2"><TextList title="Sources" items={item.sources} /><TextList title="References" items={item.references} /></div>{item.links.length ? <div className="mt-5 space-y-2">{item.links.map((link) => <a key={link.id} href={link.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm font-medium text-primary hover:underline">{link.label}<ExternalLink className="size-3.5" /></a>)}</div> : null}</Section></div> : null}
        {tab === "media" ? <Section title="Attached media">{item.media.length ? <div className="grid gap-3 sm:grid-cols-2">{item.media.map((media) => <div key={media.id} className="flex min-w-0 items-center gap-3 rounded-xl border p-4"><div className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><Image className="size-5" /></div><div className="min-w-0"><p className="truncate text-sm font-semibold">{media.name}</p><p className="mt-1 text-xs text-muted-foreground">{media.type} · {Math.max(1, Math.round(media.size / 1024))} KB</p></div></div>)}</div> : <p className="text-sm text-muted-foreground">No media is attached to this contribution.</p>}</Section> : null}
        {tab === "history" ? <Section title="Workflow history"><ol className="relative ml-2 border-l">{[...item.history].reverse().map((event) => <li key={event.id} className="relative pb-6 pl-6 last:pb-0"><span className="absolute -left-1.5 top-1 size-3 rounded-full border-2 border-background bg-primary" /><div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between"><div><p className="text-sm font-semibold">{event.action}</p><p className="text-sm text-muted-foreground">{event.actor}</p>{event.comment ? <p className="mt-2 rounded-lg bg-muted/50 p-3 text-sm leading-6">{event.comment}</p> : null}</div><time className="shrink-0 text-xs text-muted-foreground">{formatDateTime(event.timestamp)}</time></div></li>)}</ol></Section> : null}
        {tab === "discussion" ? <Section title="Review notes"><p className="mb-4 text-sm leading-6 text-muted-foreground">Notes added during workflow decisions are kept in the immutable history.</p>{item.history.filter((event) => event.comment).length ? <div className="space-y-3">{item.history.filter((event) => event.comment).map((event) => <blockquote key={event.id} className="rounded-xl border-l-4 border-primary bg-muted/30 p-4"><p className="text-sm leading-6">{event.comment}</p><footer className="mt-2 text-xs text-muted-foreground">{event.actor} · {formatDateTime(event.timestamp)}</footer></blockquote>)}</div> : <p className="text-sm text-muted-foreground">No review notes yet.</p>}</Section> : null}
      </main>

      <aside className="min-w-0 space-y-4">
        <section className="rounded-2xl border bg-card p-5"><div className="flex items-center gap-2"><ShieldCheck className="size-5 text-primary" /><h2 className="font-semibold">Source and accountability</h2></div><dl className="mt-4 space-y-4"><IconDatum icon={Building2} label="Source" value={item.provenance.sourceName} /><IconDatum icon={UserRound} label="Author" value={item.provenance.authorName} /><IconDatum icon={MapPin} label="Location" value={item.location || "Not specified"} /><IconDatum icon={CalendarDays} label="Created" value={formatDateTime(item.createdAt)} /><IconDatum icon={Clock3} label="Last updated" value={formatDateTime(item.updatedAt)} /></dl><p className="mt-4 border-t pt-4 text-xs leading-5 text-muted-foreground">HERITIA validates and publishes officially without replacing the original source.</p></section>
        {item.officialPublication ? <section className="rounded-2xl border border-primary/25 bg-primary/5 p-5"><h2 className="font-semibold text-primary">Officially published</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Published by {item.officialPublication.publishedByName} on {formatDateTime(item.officialPublication.publishedAt)}.</p></section> : null}
        {isPlatform && ["SUBMITTED", "UNDER_REVIEW", "APPROVED"].includes(item.status) ? <section className="rounded-2xl border bg-card p-5"><h2 className="font-semibold">Central validation</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">Record an optional note before making the next workflow decision.</p><Textarea value={reviewNote} onChange={(event) => setReviewNote(event.target.value)} className="mt-4 min-h-24" placeholder="Review note" />
          <div className="mt-3 grid gap-2">{item.status === "SUBMITTED" ? <Button onClick={() => transition("UNDER_REVIEW", "Review started")}>Start review</Button> : null}{item.status === "UNDER_REVIEW" ? <><Button onClick={() => transition("APPROVED", "Approved")}><CheckCheck /> Approve</Button><Button variant="outline" onClick={() => transition("REVISION_REQUIRED", "Revision requested")}><MessageSquareText /> Request revision</Button><Button variant="destructive" onClick={() => transition("REJECTED", "Rejected")}><XCircle /> Reject</Button></> : null}{item.status === "APPROVED" ? <Button onClick={() => transition("PUBLISHED", "Published officially by HERITIA")}><Send /> Publish officially</Button> : null}</div>
        </section> : null}
      </aside>
    </div>
  </div>;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) { return <section className="rounded-2xl border bg-card"><h2 className="border-b px-5 py-4 text-lg font-semibold">{title}</h2><div className="p-5">{children}</div></section>; }
function Datum({ label, value }: { label: string; value: string }) { return <div><dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt><dd className="mt-1 text-sm font-semibold">{value}</dd></div>; }
function IconDatum({ icon: Icon, label, value }: { icon: typeof Building2; label: string; value: string }) { return <div className="flex gap-3"><Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" /><div className="min-w-0"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-0.5 truncate text-sm font-medium">{value}</dd></div></div>; }
function TextList({ title, items }: { title: string; items: readonly string[] }) { return <div><h3 className="text-sm font-semibold">{title}</h3>{items.length ? <ul className="mt-2 space-y-2 text-sm text-muted-foreground">{items.map((entry) => <li key={entry} className="border-l-2 pl-3">{entry}</li>)}</ul> : <p className="mt-2 text-sm text-muted-foreground">None provided.</p>}</div>; }

