import { Archive, ArrowLeft, Building2, CalendarDays, CheckCheck, Clock3, ExternalLink, FileText, History, Image, MapPin, MessageSquareText, Pencil, Send, ShieldCheck, Trash2, UserRound, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { getWorkspaceHome } from "@/app/router/workspace-routing";
import { useAuth } from "@/features/authentication/use-auth";
import type { WorkflowActor } from "@/features/content-governance/types";
import { WorkflowBadge } from "@/features/contributions/components/workflow-badge";
import { contentImpactLabels, contributionTypeLabels, mediaTypeLabels, relationLabels } from "@/features/contributions/labels";
import type { Contribution } from "@/features/contributions/types";
import { requestAdminConfirmation } from "@/services/api/admin-confirmation";
import { contributionService } from "@/services/contributions/contribution.service";
import { notifyError, notifySuccess } from "@/shared/components/feedback/notifications";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Textarea } from "@/shared/components/ui/textarea";
import { formatDateTime } from "@/shared/utils/date";
import { CONTENT_WORKFLOW_STATUS_LABELS } from "@/shared/constants/workflow-statuses";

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
  const canArchive = item.status !== "ARCHIVED"
    && activeMembership.permissions.includes("articles.archive")
    && (isPlatform || ownsItem);
  const canMoveToTrash = item.status === "ARCHIVED"
    && activeMembership.permissions.includes("articles.delete")
    && (isPlatform || ownsItem);

  async function transition(status: Contribution["status"], action: string) {
    try {
      const updated = await contributionService.transition(
        item!.id,
        status,
        actor,
        action,
        reviewNote.trim() || undefined,
      );
      setItem(updated);
      setReviewNote("");
      notifySuccess(action, `Le statut est maintenant « ${CONTENT_WORKFLOW_STATUS_LABELS[status].toLowerCase()} ».`);
    } catch (error) {
      notifyError(
        "La transition n'a pas été enregistrée",
        error instanceof Error ? error.message : undefined,
      );
    }
  }

  async function archiveContribution() {
    const confirmed = await requestAdminConfirmation({
      title: `Archiver « ${item!.title} » ?`,
      description: "La contribution quittera les contenus actifs, mais son statut précédent et son historique seront conservés.",
      confirmLabel: "Archiver",
      variant: "destructive",
    });
    if (!confirmed) return;
    try {
      const updated = await contributionService.archive(item!.id, actor, true);
      setItem(updated);
      notifySuccess("Contribution archivée", "Elle est maintenant disponible dans les archives.");
    } catch (error) {
      notifyError("La contribution n’a pas été archivée", error instanceof Error ? error.message : undefined);
    }
  }

  async function moveContributionToTrash() {
    const confirmed = await requestAdminConfirmation({
      title: `Envoyer « ${item!.title} » à la corbeille ?`,
      description: "La contribution quittera les archives mais pourra encore être restaurée depuis la corbeille.",
      confirmLabel: "Envoyer à la corbeille",
      variant: "destructive",
    });
    if (!confirmed) return;
    try {
      await contributionService.moveToTrash(item!.id);
      notifySuccess("Contribution envoyée à la corbeille");
      navigate(`${basePath}/trash`);
    } catch (error) {
      notifyError("La contribution n’a pas été déplacée", error instanceof Error ? error.message : undefined);
    }
  }

  const tabs: readonly { id: Tab; label: string; icon: typeof FileText }[] = [
    { id: "overview", label: "Vue d’ensemble", icon: FileText }, { id: "media", label: `Médias (${item.media.length})`, icon: Image }, { id: "history", label: "Historique", icon: History }, { id: "discussion", label: "Notes d’examen", icon: MessageSquareText },
  ];

  return <div className="space-y-6">
    <div className="border-b pb-5">
      <Link to={`${basePath}/contributions`} className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Contributions</Link>
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><WorkflowBadge status={item.status} /><Badge variant="outline">{contributionTypeLabels[item.type]}</Badge></div><h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">{item.title}</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{item.subtitle || item.shortDescription}</p></div><div className="flex shrink-0 flex-wrap gap-2">{canEdit ? <Button variant="outline" onClick={() => navigate(`${basePath}/contributions/${item.id}/edit`)}><Pencil /> Modifier le brouillon</Button> : null}{ownsItem && ["DRAFT", "REVISION_REQUIRED"].includes(item.status) && activeMembership.permissions.includes("articles.submit") ? <Button onClick={() => transition("SUBMITTED", item.status === "REVISION_REQUIRED" ? "Soumise à nouveau" : "Soumise")}><Send /> Soumettre à HERITIA</Button> : null}{canArchive ? <Button variant="outline" onClick={() => void archiveContribution()}><Archive />Archiver</Button> : null}{canMoveToTrash ? <Button variant="destructive" onClick={() => void moveContributionToTrash()}><Trash2 />Corbeille</Button> : null}</div></div>
    </div>

    <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <main className="min-w-0 space-y-5">
        <div className="flex gap-1 overflow-x-auto border-b" role="tablist" aria-label="Sections de la contribution">{tabs.map(({ id, label, icon: Icon }) => <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium transition-colors ${tab === id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}><Icon className="size-4" />{label}</button>)}</div>
        {tab === "overview" ? <div className="space-y-5"><Section title="Contenu éditorial"><p className="text-base font-medium leading-7">{item.shortDescription}</p><div className="mt-4 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">{item.fullDescription}</div></Section><Section title="Classification"><dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><Datum label="Catégorie" value={item.category} /><Datum label="Sous-catégorie" value={item.subcategory || "—"} /><Datum label="Portée" value={contentImpactLabels[item.impact]} /><Datum label="Langue" value={item.language === "fr" ? "Français" : item.language === "en" ? "Anglais" : item.language.toUpperCase()} /><Datum label="Période" value={item.period || "—"} /><Datum label="Date du contenu" value={item.contentDate || "—"} /></dl></Section><Section title="Connexions HERITIA"><div className="flex flex-wrap gap-2">{item.relations.length ? item.relations.map((relation) => <Badge key={relation} variant="neutral">{relationLabels[relation]}</Badge>) : <span className="text-sm text-muted-foreground">Aucune connexion avec l’écosystème sélectionnée.</span>}</div></Section><Section title="Sources et références"><div className="grid gap-6 md:grid-cols-2"><TextList title="Sources" items={item.sources} /><TextList title="Références" items={item.references} /></div>{item.links.length ? <div className="mt-5 space-y-2">{item.links.map((link) => <a key={link.id} href={link.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm font-medium text-primary hover:underline">{link.label}<ExternalLink className="size-3.5" /></a>)}</div> : null}</Section></div> : null}
        {tab === "media" ? <Section title="Médias joints">{item.media.length ? <div className="grid gap-3 sm:grid-cols-2">{item.media.map((media) => <div key={media.id} className="flex min-w-0 items-center gap-3 rounded-xl border p-4"><div className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><Image className="size-5" /></div><div className="min-w-0"><p className="truncate text-sm font-semibold">{media.name}</p><p className="mt-1 text-xs text-muted-foreground">{mediaTypeLabels[media.type]} · {Math.max(1, Math.round(media.size / 1024))} Ko</p></div></div>)}</div> : <p className="text-sm text-muted-foreground">Aucun média n’est joint à cette contribution.</p>}</Section> : null}
        {tab === "history" ? <Section title="Historique du circuit de validation"><ol className="relative ml-2 border-l">{[...item.history].reverse().map((event) => <li key={event.id} className="relative pb-6 pl-6 last:pb-0"><span className="absolute -left-1.5 top-1 size-3 rounded-full border-2 border-background bg-primary" /><div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between"><div><p className="text-sm font-semibold">{event.action}</p><p className="text-sm text-muted-foreground">{event.actor}</p>{event.comment ? <p className="mt-2 rounded-lg bg-muted/50 p-3 text-sm leading-6">{event.comment}</p> : null}</div><time className="shrink-0 text-xs text-muted-foreground">{formatDateTime(event.timestamp)}</time></div></li>)}</ol></Section> : null}
        {tab === "discussion" ? <Section title="Notes d’examen"><p className="mb-4 text-sm leading-6 text-muted-foreground">Les notes ajoutées lors des décisions restent conservées dans l’historique immuable.</p>{item.history.filter((event) => event.comment).length ? <div className="space-y-3">{item.history.filter((event) => event.comment).map((event) => <blockquote key={event.id} className="rounded-xl border-l-4 border-primary bg-muted/30 p-4"><p className="text-sm leading-6">{event.comment}</p><footer className="mt-2 text-xs text-muted-foreground">{event.actor} · {formatDateTime(event.timestamp)}</footer></blockquote>)}</div> : <p className="text-sm text-muted-foreground">Aucune note d’examen pour le moment.</p>}</Section> : null}
      </main>

      <aside className="min-w-0 space-y-4">
        <section className="rounded-2xl border bg-card p-5"><div className="flex items-center gap-2"><ShieldCheck className="size-5 text-primary" /><h2 className="font-semibold">Provenance et responsabilité</h2></div><dl className="mt-4 space-y-4"><IconDatum icon={Building2} label="Source" value={item.provenance.sourceName} /><IconDatum icon={UserRound} label="Auteur" value={item.provenance.authorName} /><IconDatum icon={MapPin} label="Lieu" value={item.location || "Non précisé"} /><IconDatum icon={CalendarDays} label="Création" value={formatDateTime(item.createdAt)} /><IconDatum icon={Clock3} label="Dernière mise à jour" value={formatDateTime(item.updatedAt)} /></dl><p className="mt-4 border-t pt-4 text-xs leading-5 text-muted-foreground">HERITIA valide et publie officiellement sans remplacer la source d’origine.</p></section>
        {item.officialPublication ? <section className="rounded-2xl border border-primary/25 bg-primary/5 p-5"><h2 className="font-semibold text-primary">Publication officielle</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Publiée par {item.officialPublication.publishedByName} le {formatDateTime(item.officialPublication.publishedAt)}.</p></section> : null}
        {isPlatform && ["SUBMITTED", "UNDER_REVIEW", "APPROVED"].includes(item.status) ? <section className="rounded-2xl border bg-card p-5"><h2 className="font-semibold">Validation centrale</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">Ajoutez une note facultative avant la prochaine décision.</p><Textarea value={reviewNote} onChange={(event) => setReviewNote(event.target.value)} className="mt-4 min-h-24" placeholder="Note d’examen" />
          <div className="mt-3 grid gap-2">{item.status === "SUBMITTED" ? <Button onClick={() => transition("UNDER_REVIEW", "Examen commencé")}>Commencer l’examen</Button> : null}{item.status === "UNDER_REVIEW" ? <><Button onClick={() => transition("APPROVED", "Approuvée")}><CheckCheck /> Approuver</Button><Button variant="outline" onClick={() => transition("REVISION_REQUIRED", "Révision demandée")}><MessageSquareText /> Demander une révision</Button><Button variant="destructive" onClick={() => transition("REJECTED", "Rejetée")}><XCircle /> Rejeter</Button></> : null}{item.status === "APPROVED" ? <Button onClick={() => transition("PUBLISHED", "Publication officielle par HERITIA")}><Send /> Publier officiellement</Button> : null}</div>
        </section> : null}
      </aside>
    </div>
  </div>;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) { return <section className="rounded-2xl border bg-card"><h2 className="border-b px-5 py-4 text-lg font-semibold">{title}</h2><div className="p-5">{children}</div></section>; }
function Datum({ label, value }: { label: string; value: string }) { return <div><dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt><dd className="mt-1 text-sm font-semibold">{value}</dd></div>; }
function IconDatum({ icon: Icon, label, value }: { icon: typeof Building2; label: string; value: string }) { return <div className="flex gap-3"><Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" /><div className="min-w-0"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-0.5 truncate text-sm font-medium">{value}</dd></div></div>; }
function TextList({ title, items }: { title: string; items: readonly string[] }) { return <div><h3 className="text-sm font-semibold">{title}</h3>{items.length ? <ul className="mt-2 space-y-2 text-sm text-muted-foreground">{items.map((entry) => <li key={entry} className="border-l-2 pl-3">{entry}</li>)}</ul> : <p className="mt-2 text-sm text-muted-foreground">Aucun élément renseigné.</p>}</div>; }

