import { ArrowLeft, BarChart3, CalendarDays, CheckCheck, Clock3, Compass, Gift, MapPin, Pencil, Route, Send, ShieldCheck, Trophy, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { getWorkspaceHome } from "@/app/router/workspace-routing";
import { useAuth } from "@/features/authentication/use-auth";
import type { WorkflowActor } from "@/features/content-governance/types";
import { WorkflowBadge } from "@/features/contributions/components/workflow-badge";
import type { Expedition } from "@/features/expeditions/types";
import { ExpeditionImageCarousel } from "@/features/expeditions/components/expedition-image-carousel";
import { expeditionService } from "@/services/expeditions/expedition.service";
import { notifyError, notifySuccess } from "@/shared/components/feedback/notifications";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";

type Tab = "journey" | "participants" | "analytics";

export function ExpeditionDetailsPage() {
  const { expeditionId } = useParams();
  const { session, activeMembership } = useAuth();
  const navigate = useNavigate();
  const [item, setItem] = useState<Expedition | null>(() => expeditionId ? expeditionService.get(expeditionId) : null);
  const [tab, setTab] = useState<Tab>("journey");
  useEffect(() => { const refresh = () => setItem(expeditionId ? expeditionService.get(expeditionId) : null); window.addEventListener("heritia:expeditions-updated", refresh); return () => window.removeEventListener("heritia:expeditions-updated", refresh); }, [expeditionId]);
  if (!session || !activeMembership) return null;
  const basePath = getWorkspaceHome(activeMembership.workspace);
  if (!item) return <Navigate to={`${basePath}/expeditions`} replace />;
  const actor: WorkflowActor = { userId: session.user.id, name: session.user.name, workspaceId: activeMembership.workspace.id, workspaceName: activeMembership.workspace.name, workspaceType: activeMembership.workspace.type, permissions: activeMembership.permissions };
  const isPlatform = activeMembership.workspace.type === "HERITIA";
  const ownsItem = item.provenance.workspaceId === actor.workspaceId;
  async function transition(status: Expedition["status"]) {
    try {
      const updated = await expeditionService.transition(item!.id, status, actor);
      setItem(updated);
      notifySuccess("Expédition mise à jour", "Le nouveau statut est enregistré dans l’historique.");
    } catch (error) {
      notifyError(
        "L'expédition n'a pas été mise à jour",
        error instanceof Error ? error.message : undefined,
      );
    }
  }
  const completed = item.participants.filter((participant) => participant.status === "COMPLETED").length;
  const completionRate = item.participants.length ? Math.round((completed / item.participants.length) * 100) : 0;
  const averageProgress = item.participants.length ? Math.round(item.participants.reduce((sum, participant) => sum + participant.progress, 0) / item.participants.length) : 0;
  const tabs: readonly { id: Tab; label: string; icon: typeof Route }[] = [{ id: "journey", label: "Parcours", icon: Route }, { id: "participants", label: `Participants (${item.participants.length})`, icon: Users }, { id: "analytics", label: "Analyses", icon: BarChart3 }];

  return <div className="space-y-6">
    <div className="border-b pb-5"><Link to={`${basePath}/expeditions`} className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Expéditions</Link><div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><WorkflowBadge status={item.status} /><Badge variant="outline">{item.difficulty === "BEGINNER" ? "Débutant" : item.difficulty === "INTERMEDIATE" ? "Intermédiaire" : "Avancé"}</Badge><Badge variant="neutral">{item.mode === "REMOTE" ? "À distance" : item.mode === "PHYSICAL" ? "Sur place" : "Hybride"}</Badge></div><h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">{item.title}</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{item.subtitle}</p></div><div className="flex shrink-0 flex-wrap gap-2">{ownsItem && ["DRAFT", "REVISION_REQUIRED"].includes(item.status) ? <Button variant="outline" onClick={() => navigate(`${basePath}/expeditions/${item.id}/edit`)}><Pencil /> Modifier le parcours</Button> : null}{ownsItem && item.status === "DRAFT" ? <Button onClick={() => transition("SUBMITTED")}><Send /> Soumettre à HERITIA</Button> : null}{isPlatform && item.status === "SUBMITTED" ? <Button onClick={() => transition("UNDER_REVIEW")}>Commencer l’examen</Button> : null}{isPlatform && item.status === "UNDER_REVIEW" ? <Button onClick={() => transition("APPROVED")}><CheckCheck /> Approuver</Button> : null}{isPlatform && item.status === "APPROVED" ? <Button onClick={() => transition("PUBLISHED")}><Send /> Publier</Button> : null}</div></div></div>
    <div className="relative aspect-[16/5] min-h-44 overflow-hidden rounded-2xl border bg-earth-soft"><ExpeditionImageCarousel images={item.coverImages?.length ? item.coverImages : [item.coverName]} alt={`Couverture de l’expédition ${item.title}`} className="absolute inset-0" /><div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B3C5D]/90 to-[#1E3A8A]/35 p-4 text-white"><p className="text-xs text-white/70">{item.organizer}</p><p className="mt-1 font-semibold">{item.location} · {item.startDate} — {item.endDate}</p></div></div>
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Étapes du parcours" value={item.steps.length} icon={Route} /><Metric label="Participants" value={item.participants.length} icon={Users} /><Metric label="Progression moyenne" value={`${averageProgress}%`} icon={BarChart3} /><Metric label="Taux de réussite" value={`${completionRate}%`} icon={Trophy} /></section>
    <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <main className="min-w-0 space-y-5"><div className="flex gap-1 overflow-x-auto border-b" role="tablist">{tabs.map(({ id, label, icon: Icon }) => <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium ${tab === id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}><Icon className="size-4" />{label}</button>)}</div>
        {tab === "journey" ? <><Section title="À propos de cette expédition"><p className="whitespace-pre-wrap text-sm leading-7 text-muted-foreground">{item.description}</p></Section><Section title="Carte du parcours">{item.steps.map((step, index) => <article key={step.id} className="relative border-l-2 border-primary/20 pb-7 pl-6 last:pb-0"><span className="absolute -left-3 top-0 grid size-6 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{index + 1}</span><div className="rounded-xl border p-4"><div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between"><div><h3 className="font-semibold">{step.title}</h3><p className="mt-1 text-sm text-muted-foreground">{step.description}</p></div>{step.location ? <Badge variant="outline"><MapPin className="size-3" />{step.location}</Badge> : null}</div><p className="mt-4 text-sm leading-6">{step.content}</p><div className="mt-4 grid gap-3 sm:grid-cols-2"><Datum label="Tâche du participant" value={step.task} /><Datum label="Point de passage" value={step.checkpoint} /></div>{step.reward ? <p className="mt-3 text-xs font-medium text-primary">Récompense : {step.reward}</p> : null}</div></article>)}</Section></> : null}
        {tab === "participants" ? <Section title="Progression des participants">{item.participants.length ? <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead className="border-b text-xs uppercase tracking-wide text-muted-foreground"><tr><th className="px-3 py-3">Participant</th><th className="px-3 py-3">Statut</th><th className="px-3 py-3">Progression</th><th className="px-3 py-3">Points de passage</th><th className="px-3 py-3">Moyenne aux quiz</th></tr></thead><tbody className="divide-y">{item.participants.map((participant) => <tr key={participant.id}><td className="px-3 py-4 font-medium">{participant.name}</td><td className="px-3 py-4"><Badge variant="neutral">{participant.status === "COMPLETED" ? "Terminé" : participant.status === "STARTED" ? "En cours" : "Inscrit"}</Badge></td><td className="px-3 py-4"><div className="flex items-center gap-3"><div className="h-2 w-24 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary" style={{ width: `${participant.progress}%` }} /></div><span>{participant.progress}%</span></div></td><td className="px-3 py-4">{participant.checkpoints}/{item.steps.length}</td><td className="px-3 py-4">{participant.quizAverage}%</td></tr>)}</tbody></table></div> : <p className="text-sm text-muted-foreground">Aucun participant n’a encore rejoint cette expédition.</p>}</Section> : null}
        {tab === "analytics" ? <div className="grid gap-4 md:grid-cols-2"><Analytic title="Taux de réussite" value={`${completionRate}%`} detail={`${completed} participant(s) sur ${item.participants.length} ont terminé le parcours.`} /><Analytic title="Progression moyenne" value={`${averageProgress}%`} detail="Progression moyenne de l’ensemble des participants inscrits." /><Analytic title="Points de passage atteints" value={item.participants.reduce((sum, participant) => sum + participant.checkpoints, 0)} detail="Total atteint par la cohorte actuelle." /><Analytic title="Score moyen aux quiz" value={`${item.participants.length ? Math.round(item.participants.reduce((sum, participant) => sum + participant.quizAverage, 0) / item.participants.length) : 0}%`} detail="Résultat des vérifications de connaissances." /></div> : null}
        {tab === "journey" && item.steps.some((step) => step.attachments?.length) ? <Section title="Ressources du parcours">
          <div className="space-y-4">{item.steps.filter((step) => step.attachments?.length).map((step) => <div key={step.id}>
            <h3 className="text-sm font-semibold">{step.title}</h3>
            <ul className="mt-2 space-y-2">{step.attachments?.map((attachment) => <li key={attachment.id} className="text-sm">
              <a href={attachment.url} target="_blank" rel="noopener noreferrer" className="text-primary underline-offset-2 hover:underline">{attachment.title}</a>
              <span className="ml-2 text-xs text-muted-foreground">{attachment.kind === "BOOK" ? "Livre / PDF" : attachment.kind === "VIDEO" ? "Vidéo" : attachment.kind === "IMAGE" ? "Image" : "Lien"}</span>
            </li>)}</ul>
          </div>)}</div>
        </Section> : null}
      </main>
      <aside className="space-y-4"><section className="rounded-2xl border bg-card p-5"><h2 className="flex items-center gap-2 font-semibold"><Compass className="size-5 text-petrol" /> Informations</h2><dl className="mt-4 space-y-4"><IconDatum icon={ShieldCheck} label="Source" value={item.provenance.sourceName} /><IconDatum icon={MapPin} label="Lieu" value={item.location} /><IconDatum icon={Clock3} label="Durée" value={item.estimatedDuration} /><IconDatum icon={CalendarDays} label="Dates" value={`${item.startDate} – ${item.endDate}`} /></dl></section><section className="rounded-2xl border bg-card p-5"><h2 className="flex items-center gap-2 font-semibold"><Gift className="size-5 text-primary" /> Récompense finale</h2><dl className="mt-4 grid grid-cols-2 gap-4"><Datum label="Points" value={String(item.reward.points)} /><Datum label="Progression" value={`${item.reward.progression}%`} /><Datum label="Badge" value={item.reward.badge ?? "—"} /><Datum label="Tampon du passeport" value={item.reward.passportStamp ?? "—"} /></dl></section><section className="rounded-2xl border bg-muted/30 p-5"><h2 className="font-semibold">Conditions d’accès</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Niveau {item.prerequisites.minimumLevel ?? "ouvert"} · {item.prerequisites.ageRange ?? "Tous les âges"}{item.prerequisites.requiredBadge ? ` · Badge : ${item.prerequisites.requiredBadge}` : ""}</p></section></aside>
    </div>
  </div>;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) { return <section className="rounded-2xl border bg-card"><h2 className="border-b px-5 py-4 text-lg font-semibold">{title}</h2><div className="p-5">{children}</div></section>; }
function Metric({ label, value, icon: Icon }: { label: string; value: string | number; icon: typeof Route }) { return <div className="rounded-xl border bg-card p-4"><div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">{label}</p><Icon className="size-4 text-primary" /></div><p className="mt-2 text-2xl font-semibold">{value}</p></div>; }
function Datum({ label, value }: { label: string; value: string }) { return <div><dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt><dd className="mt-1 text-sm font-semibold">{value}</dd></div>; }
function IconDatum({ icon: Icon, label, value }: { icon: typeof ShieldCheck; label: string; value: string }) { return <div className="flex gap-3"><Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" /><div><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-1 text-sm font-medium">{value}</dd></div></div>; }
function Analytic({ title, value, detail }: { title: string; value: string | number; detail: string }) { return <section className="rounded-2xl border bg-card p-5"><p className="text-sm font-medium text-muted-foreground">{title}</p><p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p><p className="mt-2 text-sm leading-6 text-muted-foreground">{detail}</p></section>; }

