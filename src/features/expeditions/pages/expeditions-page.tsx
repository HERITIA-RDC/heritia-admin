import {
  CheckCheck,
  Compass,
  Eye,
  Flag,
  MapPin,
  Plus,
  Send,
  Trophy,
  Users,
} from "lucide-react";
import {
  type FormEvent,
  useEffect,
  useState,
} from "react";
import { useAuth } from "@/features/authentication/use-auth";
import type { WorkflowActor } from "@/features/content-governance/types";
import { WorkflowBadge } from "@/features/contributions/components/workflow-badge";
import type {
  Expedition,
  ExpeditionDifficulty,
  ExpeditionDraftInput,
  ExpeditionMode,
} from "@/features/expeditions/types";
import { expeditionService } from "@/services/expeditions/expedition.service";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { notifySuccess } from "@/shared/components/feedback/notifications";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";

export function ExpeditionsPage() {
  const { session, activeMembership } = useAuth();
  const [items, setItems] = useState(expeditionService.list());
  const [builderOpen, setBuilderOpen] = useState(false);
  const [selected, setSelected] = useState<Expedition | null>(null);

  useEffect(() => {
    const refresh = () => {
      setItems(expeditionService.list());
      setSelected((current) => current
        ? expeditionService.list().find((item) => item.id === current.id) ?? null
        : null);
    };
    window.addEventListener("heritia:expeditions-updated", refresh);
    return () => window.removeEventListener("heritia:expeditions-updated", refresh);
  }, []);

  if (!session || !activeMembership) return null;
  const actor: WorkflowActor = {
    userId: session.user.id,
    name: session.user.name,
    workspaceId: activeMembership.workspace.id,
    workspaceName: activeMembership.workspace.name,
    workspaceType: activeMembership.workspace.type,
    permissions: activeMembership.permissions,
  };
  const isPlatform = activeMembership.workspace.type === "HERITIA";
  const visible = isPlatform
    ? items
    : items.filter((item) => item.provenance.workspaceId === activeMembership.workspace.id);
  const canCreate = activeMembership.permissions.includes("expeditions.update");

  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input: ExpeditionDraftInput = {
      title: String(form.get("title") ?? ""),
      subtitle: String(form.get("subtitle") ?? ""),
      description: String(form.get("description") ?? ""),
      coverName: String(form.get("coverName") ?? "Couverture à ajouter"),
      category: String(form.get("category") ?? "Culture"),
      type: String(form.get("type") ?? "CULTURAL_JOURNEY"),
      difficulty: String(form.get("difficulty")) as ExpeditionDifficulty,
      estimatedDuration: String(form.get("estimatedDuration") ?? ""),
      startDate: String(form.get("startDate") ?? ""),
      endDate: String(form.get("endDate") ?? ""),
      registrationStart: String(form.get("registrationStart") ?? ""),
      registrationEnd: String(form.get("registrationEnd") ?? ""),
      location: String(form.get("location") ?? ""),
      mode: String(form.get("mode")) as ExpeditionMode,
      participantLimit: Number(form.get("participantLimit") ?? 0),
      audience: String(form.get("audience") ?? ""),
      prerequisites: {
        minimumLevel: Number(form.get("minimumLevel") ?? 0) || undefined,
        requiredQuiz: String(form.get("requiredQuiz") ?? "") || undefined,
        passportRequirement: String(form.get("passportRequirement") ?? "") || undefined,
        ageRange: String(form.get("ageRange") ?? "") || undefined,
        requiredBadge: String(form.get("requiredBadge") ?? "") || undefined,
        requiredKnowledge: String(form.get("requiredKnowledge") ?? "") || undefined,
      },
      steps: [
        {
          id: `step-${crypto.randomUUID()}`,
          title: String(form.get("stepTitle") ?? "Étape 1"),
          description: String(form.get("stepDescription") ?? ""),
          location: String(form.get("stepLocation") ?? "") || undefined,
          content: String(form.get("stepContent") ?? ""),
          task: String(form.get("stepTask") ?? ""),
          quiz: String(form.get("stepQuiz") ?? "") || undefined,
          checkpoint: String(form.get("stepCheckpoint") ?? ""),
          mapResourceId: String(form.get("mapResourceId") ?? "") || undefined,
          reward: String(form.get("stepReward") ?? "") || undefined,
        },
      ],
      reward: {
        points: Number(form.get("rewardPoints") ?? 0),
        badge: String(form.get("rewardBadge") ?? "") || undefined,
        title: String(form.get("rewardTitle") ?? "") || undefined,
        passportStamp: String(form.get("passportStamp") ?? "") || undefined,
        progression: Number(form.get("rewardProgression") ?? 0),
        unlock: String(form.get("rewardUnlock") ?? "") || undefined,
      },
    };
    expeditionService.create(input, actor);
    setBuilderOpen(false);
    notifySuccess("Expédition enregistrée", "Le brouillon peut maintenant être enrichi et soumis.");
  }

  function transition(item: Expedition, status: Expedition["status"]) {
    expeditionService.transition(item.id, status, actor);
    notifySuccess(`Expédition : ${status.replaceAll("_", " ")}`);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={isPlatform ? "Parcours globaux et validation" : "Parcours du workspace"}
        title="Expéditions"
        description={isPlatform
          ? "Créez les expéditions globales HERITIA et validez celles soumises par les institutions ou communautés."
          : "Concevez, prévisualisez et soumettez vos expéditions. La publication officielle reste centralisée lorsque le workflow l’exige."}
        actions={canCreate ? (
          <Button onClick={() => setBuilderOpen(true)}>
            <Plus />
            Créer une expédition
          </Button>
        ) : undefined}
      />

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Expéditions" value={visible.length} icon={Compass} />
        <Metric
          label="À valider"
          value={visible.filter((item) => ["SUBMITTED", "UNDER_REVIEW"].includes(item.status)).length}
          icon={Flag}
        />
        <Metric
          label="Participants"
          value={visible.reduce((sum, item) => sum + item.participants.length, 0)}
          icon={Users}
        />
        <Metric
          label="Étapes"
          value={visible.reduce((sum, item) => sum + item.steps.length, 0)}
          icon={MapPin}
        />
      </section>

      {visible.length ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {visible.map((item) => (
            <Card key={item.id} className="overflow-hidden">
              <div className="h-24 bg-[linear-gradient(135deg,var(--color-primary),var(--color-info))] p-4 text-white">
                <Badge variant="outline" className="border-white/30 text-white">
                  {item.difficulty}
                </Badge>
              </div>
              <CardContent className="space-y-4 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-primary uppercase">
                      {item.category} · {item.mode}
                    </p>
                    <h2 className="mt-2 text-lg font-semibold">{item.title}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {item.subtitle}
                    </p>
                  </div>
                  <WorkflowBadge status={item.status} />
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <MiniStat label="Étapes" value={item.steps.length} />
                  <MiniStat label="Places" value={item.participantLimit} />
                  <MiniStat label="Points" value={item.reward.points} />
                </div>
                <div className="rounded-xl border bg-muted/30 p-3 text-xs leading-5 text-muted-foreground">
                  Source : <span className="font-semibold text-foreground">{item.provenance.sourceName}</span> · Organisateur : {item.organizer}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelected(item)}
                  >
                    <Eye />
                    Détails et participants
                  </Button>
                  {item.status === "DRAFT"
                    && item.provenance.workspaceId === actor.workspaceId ? (
                      <Button size="sm" onClick={() => transition(item, "SUBMITTED")}>
                        <Send />
                        Soumettre
                      </Button>
                    ) : null}
                  {isPlatform && item.status === "SUBMITTED" ? (
                    <Button size="sm" onClick={() => transition(item, "UNDER_REVIEW")}>
                      Commencer la revue
                    </Button>
                  ) : null}
                  {isPlatform && item.status === "UNDER_REVIEW" ? (
                    <Button size="sm" onClick={() => transition(item, "APPROVED")}>
                      <CheckCheck />
                      Approuver
                    </Button>
                  ) : null}
                  {isPlatform && item.status === "APPROVED" ? (
                    <Button size="sm" onClick={() => transition(item, "PUBLISHED")}>
                      <Send />
                      Publier sur HERITIA
                    </Button>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Compass}
          title="Aucune expédition"
          description="Aucune expédition n’est disponible dans ce workspace."
          action={canCreate ? (
            <Button onClick={() => setBuilderOpen(true)}>
              <Plus />
              Créer une expédition
            </Button>
          ) : undefined}
        />
      )}

      <ExpeditionBuilderDialog
        open={builderOpen}
        onOpenChange={setBuilderOpen}
        onSubmit={create}
        sourceName={activeMembership.workspace.type === "HERITIA"
          ? "HERITIA"
          : activeMembership.workspace.name}
      />
      <ExpeditionDetailsDialog
        item={selected}
        onOpenChange={(open) => !open && setSelected(null)}
      />
    </div>
  );
}

function ExpeditionBuilderDialog({
  open,
  onOpenChange,
  onSubmit,
  sourceName,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  sourceName: string;
}) {
  const [step, setStep] = useState(0);
  const steps = ["Base", "Prérequis", "Parcours", "Récompenses", "Preview"];
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[94vh] max-w-5xl overflow-x-hidden overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Expedition Builder</DialogTitle>
          <DialogDescription>
            Source verrouillée : {sourceName}. Chaque section est enregistrée dans un contrat compatible avec la future API.
          </DialogDescription>
        </DialogHeader>
        <form className="mt-5 space-y-5" onSubmit={onSubmit}>
          <div className="rounded-xl border bg-muted/30 p-4">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-primary">Étape {step + 1} / {steps.length}</span>
              <span>{steps[step]}</span>
            </div>
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {steps.map((label, index) => (
                <Button
                  key={label}
                  type="button"
                  size="sm"
                  variant={step === index ? "secondary" : "ghost"}
                  onClick={() => setStep(index)}
                >
                  {index + 1}. {label}
                </Button>
              ))}
            </div>
          </div>

          <section className={step === 0 ? "space-y-4" : "hidden"}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Titre" id="expedition-title"><Input id="expedition-title" name="title" required /></Field>
              <Field label="Sous-titre" id="expedition-subtitle"><Input id="expedition-subtitle" name="subtitle" required /></Field>
              <Field label="Catégorie" id="expedition-category"><Input id="expedition-category" name="category" required /></Field>
              <Field label="Type" id="expedition-type"><Input id="expedition-type" name="type" defaultValue="CULTURAL_JOURNEY" required /></Field>
              <Field label="Difficulté" id="expedition-difficulty">
                <select id="expedition-difficulty" name="difficulty" defaultValue="BEGINNER" className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm">
                  <option value="BEGINNER">Débutant</option>
                  <option value="INTERMEDIATE">Intermédiaire</option>
                  <option value="ADVANCED">Avancé</option>
                </select>
              </Field>
              <Field label="Durée estimée" id="expedition-duration"><Input id="expedition-duration" name="estimatedDuration" placeholder="2 h 30" required /></Field>
              <Field label="Lieu" id="expedition-location"><Input id="expedition-location" name="location" required /></Field>
              <Field label="Mode" id="expedition-mode">
                <select id="expedition-mode" name="mode" defaultValue="HYBRID" className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm">
                  <option value="REMOTE">À distance</option>
                  <option value="PHYSICAL">Physique</option>
                  <option value="HYBRID">Hybride</option>
                </select>
              </Field>
              <Field label="Début" id="expedition-start"><Input id="expedition-start" name="startDate" type="date" required /></Field>
              <Field label="Fin" id="expedition-end"><Input id="expedition-end" name="endDate" type="date" required /></Field>
              <Field label="Ouverture inscriptions" id="registration-start"><Input id="registration-start" name="registrationStart" type="date" required /></Field>
              <Field label="Clôture inscriptions" id="registration-end"><Input id="registration-end" name="registrationEnd" type="date" required /></Field>
              <Field label="Limite de participants" id="participant-limit"><Input id="participant-limit" name="participantLimit" type="number" min="1" defaultValue="50" required /></Field>
              <Field label="Audience" id="expedition-audience"><Input id="expedition-audience" name="audience" required /></Field>
              <Field label="Fichier de couverture" id="expedition-cover"><Input id="expedition-cover" name="coverName" placeholder="couverture.jpg" /></Field>
            </div>
            <Field label="Description" id="expedition-description"><Textarea id="expedition-description" name="description" className="min-h-28" required /></Field>
          </section>

          <section className={step === 1 ? "grid gap-4 sm:grid-cols-2" : "hidden"}>
            <Field label="Niveau minimum" id="minimum-level"><Input id="minimum-level" name="minimumLevel" type="number" min="0" /></Field>
            <Field label="Quiz requis" id="required-quiz"><Input id="required-quiz" name="requiredQuiz" /></Field>
            <Field label="Exigence Passeport" id="passport-requirement"><Input id="passport-requirement" name="passportRequirement" /></Field>
            <Field label="Tranche d’âge" id="age-range"><Input id="age-range" name="ageRange" /></Field>
            <Field label="Badge requis" id="required-badge"><Input id="required-badge" name="requiredBadge" /></Field>
            <Field label="Connaissances requises" id="required-knowledge"><Input id="required-knowledge" name="requiredKnowledge" /></Field>
          </section>

          <section className={step === 2 ? "space-y-4" : "hidden"}>
            <p className="rounded-xl bg-secondary p-3 text-xs text-secondary-foreground">
              Une première étape complète est créée. D’autres étapes pourront être ajoutées après enregistrement.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Titre de l’étape" id="step-title"><Input id="step-title" name="stepTitle" required /></Field>
              <Field label="Lieu" id="step-location"><Input id="step-location" name="stepLocation" /></Field>
              <Field label="Contenu" id="step-content"><Input id="step-content" name="stepContent" required /></Field>
              <Field label="Tâche" id="step-task"><Input id="step-task" name="stepTask" required /></Field>
              <Field label="Quiz" id="step-quiz"><Input id="step-quiz" name="stepQuiz" /></Field>
              <Field label="Checkpoint" id="step-checkpoint"><Input id="step-checkpoint" name="stepCheckpoint" required /></Field>
              <Field label="Ressource carte" id="map-resource"><Input id="map-resource" name="mapResourceId" /></Field>
              <Field label="Récompense d’étape" id="step-reward"><Input id="step-reward" name="stepReward" /></Field>
            </div>
            <Field label="Description de l’étape" id="step-description"><Textarea id="step-description" name="stepDescription" required /></Field>
          </section>

          <section className={step === 3 ? "grid gap-4 sm:grid-cols-2" : "hidden"}>
            <Field label="Points" id="reward-points"><Input id="reward-points" name="rewardPoints" type="number" min="0" defaultValue="100" /></Field>
            <Field label="Progression (%)" id="reward-progression"><Input id="reward-progression" name="rewardProgression" type="number" min="0" max="100" defaultValue="5" /></Field>
            <Field label="Badge" id="reward-badge"><Input id="reward-badge" name="rewardBadge" /></Field>
            <Field label="Titre" id="reward-title"><Input id="reward-title" name="rewardTitle" /></Field>
            <Field label="Tampon Passeport" id="passport-stamp"><Input id="passport-stamp" name="passportStamp" /></Field>
            <Field label="Déblocage" id="reward-unlock"><Input id="reward-unlock" name="rewardUnlock" /></Field>
          </section>

          <section className={step === 4 ? "space-y-4" : "hidden"}>
            <div className="rounded-2xl border bg-card p-6">
              <Badge variant="primary">Preview de l’expédition</Badge>
              <h2 className="mt-4 text-2xl font-semibold">Parcours culturel prêt à configurer</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                La preview finale reprendra titre, couverture, dates, parcours, quiz, carte, badge, Passeport, audience et invitations.
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <PreviewItem icon={MapPin} label="Carte et checkpoints" />
                <PreviewItem icon={Trophy} label="Badge, titre et points" />
                <PreviewItem icon={Users} label="Audience et invitations" />
              </div>
            </div>
          </section>

          <DialogFooter className="flex-row justify-between sm:justify-between">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
            <div className="flex gap-2">
              {step > 0 ? <Button type="button" variant="ghost" onClick={() => setStep((value) => value - 1)}>Précédent</Button> : null}
              {step < steps.length - 1 ? <Button type="button" onClick={() => setStep((value) => value + 1)}>Continuer</Button> : null}
              <Button type="submit">Enregistrer</Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ExpeditionDetailsDialog({
  item,
  onOpenChange,
}: {
  item: Expedition | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={Boolean(item)} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[94vh] max-w-6xl overflow-x-hidden overflow-y-auto">
        {item ? (
          <>
            <DialogHeader>
              <DialogTitle>{item.title}</DialogTitle>
              <DialogDescription>{item.description}</DialogDescription>
            </DialogHeader>
            <div className="mt-5 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="space-y-5">
                <Card>
                  <CardHeader><CardTitle>Parcours</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    {item.steps.map((step, index) => (
                      <div key={step.id} className="rounded-xl border p-4">
                        <p className="text-xs font-semibold text-primary uppercase">Étape {index + 1}</p>
                        <p className="mt-2 font-semibold">{step.title}</p>
                        <p className="mt-1 text-sm leading-6 text-muted-foreground">{step.description}</p>
                        <p className="mt-2 text-xs">Checkpoint : {step.checkpoint}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle>Participants</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    {item.participants.length ? item.participants.map((participant) => (
                      <div key={participant.id} className="rounded-xl border p-4">
                        <div className="flex items-center justify-between gap-3">
                          <p className="font-semibold">{participant.name}</p>
                          <Badge variant={participant.status === "COMPLETED" ? "success" : "info"}>{participant.status}</Badge>
                        </div>
                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary" style={{ width: `${participant.progress}%` }} /></div>
                        <p className="mt-2 text-xs text-muted-foreground">{participant.progress}% · {participant.checkpoints} checkpoints · quiz {participant.quizAverage}%</p>
                      </div>
                    )) : <p className="text-sm text-muted-foreground">Aucun participant inscrit pour le moment.</p>}
                  </CardContent>
                </Card>
              </div>
              <div className="space-y-5">
                <Card>
                  <CardHeader><CardTitle>Impact joueur</CardTitle></CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <Detail label="Points" value={String(item.reward.points)} />
                    <Detail label="Badge" value={item.reward.badge ?? "Aucun"} />
                    <Detail label="Titre" value={item.reward.title ?? "Aucun"} />
                    <Detail label="Passeport" value={item.reward.passportStamp ?? "Aucun"} />
                    <Detail label="Progression" value={`+${item.reward.progression}%`} />
                  </CardContent>
                </Card>
                <Card className="border-primary/20 bg-secondary/20">
                  <CardHeader><CardTitle>Provenance</CardTitle></CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <Detail label="Source" value={item.provenance.sourceName} />
                    <Detail label="Auteur" value={item.provenance.authorName} />
                    <Detail label="Workspace" value={item.provenance.workspaceName} />
                    <p className="rounded-xl border bg-card p-3 text-xs leading-5 text-muted-foreground">
                      La source produit et soumet. HERITIA assure la validation centrale et la publication officielle.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function Metric({ label, value, icon: Icon }: { label: string; value: number; icon: typeof Compass }) {
  return <Card><CardContent className="flex items-center justify-between p-5"><div><p className="text-sm text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-semibold">{value}</p></div><span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary"><Icon className="size-5" /></span></CardContent></Card>;
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return <div className="rounded-xl bg-muted/50 p-3"><p className="text-lg font-semibold">{value}</p><p className="mt-1 text-[10px] text-muted-foreground uppercase">{label}</p></div>;
}

function PreviewItem({ icon: Icon, label }: { icon: typeof MapPin; label: string }) {
  return <div className="rounded-xl border p-4"><Icon className="size-5 text-primary" /><p className="mt-3 text-sm font-semibold">{label}</p></div>;
}

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label htmlFor={id}>{label}</Label>{children}</div>;
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 font-medium">{value}</p></div>;
}
