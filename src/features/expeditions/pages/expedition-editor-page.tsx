import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react";
import { type FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { getWorkspaceHome } from "@/app/router/workspace-routing";
import { useAuth } from "@/features/authentication/use-auth";
import type { WorkflowActor } from "@/features/content-governance/types";
import { ExpeditionImageCarousel } from "@/features/expeditions/components/expedition-image-carousel";
import { ExpeditionProgressPanel, type ExpeditionProgressSection } from "@/features/expeditions/components/expedition-progress-panel";
import { RdcLocationPicker } from "@/features/expeditions/components/rdc-location-picker";
import type {
  ExpeditionAttachment,
  ExpeditionDifficulty,
  ExpeditionDraftInput,
  ExpeditionMode,
  ExpeditionStep,
} from "@/features/expeditions/types";
import { requestAdminConfirmation } from "@/services/api/admin-confirmation";
import {
  loadExpeditionCatalog,
  type ExpeditionCatalog,
} from "@/services/expeditions/expedition-catalog.service";
import { uploadExpeditionMedia } from "@/services/expeditions/expedition-media.service";
import { expeditionService } from "@/services/expeditions/expedition.service";
import { notifyError, notifySuccess } from "@/shared/components/feedback/notifications";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";

type AttachmentDraft = ExpeditionAttachment & { file?: File };
type StepDraft = Omit<ExpeditionStep, "attachments"> & { attachments: AttachmentDraft[] };
type LocalCover = { file: File; preview: string };

const emptyCatalog: ExpeditionCatalog = {
  expeditions: [], badges: [], titles: [], passportStamps: [], knowledge: [], unavailable: false,
};

const congoPlaces = [
  "Kinshasa", "Lubumbashi", "Kisangani", "Goma", "Bukavu", "Matadi",
  "Mbanza-Ngungu", "Kikwit", "Mbuji-Mayi", "Kananga", "Kolwezi", "Kindu",
  "Mbandaka", "Beni", "Parc national des Virunga", "Parc national de la Salonga",
  "Parc national de Kahuzi-Biega", "Parc national de la Garamba", "Parc national de l’Upemba",
];
const audiences = [
  "Tous publics", "Enfants de 6 à 12 ans", "Adolescents", "Étudiants",
  "Familles", "Enseignants", "Chercheurs", "Communautés locales", "Visiteurs du musée",
];

const activityTemplates = [
  { id: "orientation", label: "Orientation sur le lieu", kind: "orientation", title: "Se repérer", description: "Présenter le lieu et l’objectif de cette étape.", task: "Identifier un repère et décrire son importance.", checkpoint: "Repère localisé et décrit." },
  { id: "reading", label: "Lecture et analyse", kind: "reading", title: "Lire une source", description: "Explorer un document ou un livre lié au thème.", task: "Relever une idée et citer la source consultée.", checkpoint: "Source lue et idée principale relevée." },
  { id: "exploration", label: "Observation sur le terrain", kind: "exploration", title: "Observer le patrimoine", description: "Observer un lieu, un objet ou un élément du paysage.", task: "Noter trois observations vérifiables.", checkpoint: "Observations enregistrées." },
  { id: "reflection", label: "Échange et réflexion", kind: "reflection", title: "Relier les connaissances", description: "Comparer les ressources et les points de vue.", task: "Expliquer un lien entre deux sources.", checkpoint: "Lien argumenté entre les sources." },
  { id: "quiz", label: "Questions de compréhension", kind: "reflection", title: "Vérifier sa compréhension", description: "Préparer des questions à relier à un quiz validé.", task: "Répondre aux questions après lecture des ressources.", checkpoint: "Réponses vérifiées par l’équipe éditoriale." },
] as const;

function newStep(template: (typeof activityTemplates)[number] = activityTemplates[0]): StepDraft {
  return {
    id: `step-${crypto.randomUUID()}`,
    kind: template.kind,
    title: template.title,
    description: template.description,
    content: "Compléter ici les connaissances vérifiées et les sources utilisées.",
    task: template.task,
    checkpoint: template.checkpoint,
    attachments: [],
  };
}

function inputText(form: FormData, name: string): string {
  return String(form.get(name) ?? "").trim();
}

function shiftDate(value: string, days: number): string | undefined {
  if (!value) return undefined;
  const date = new Date(`${value}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function ExpeditionEditorPage() {
  const { expeditionId } = useParams();
  const { session, activeMembership } = useAuth();
  const navigate = useNavigate();
  const existing = useMemo(
    () => expeditionId ? expeditionService.get(expeditionId) : null,
    [expeditionId],
  );
  const [catalog, setCatalog] = useState<ExpeditionCatalog>(emptyCatalog);
  const [coverUrls, setCoverUrls] = useState<string[]>(() => existing?.coverImages?.length
    ? [...existing.coverImages]
    : existing?.coverName?.startsWith("http") ? [existing.coverName] : []);
  const [localCovers, setLocalCovers] = useState<LocalCover[]>([]);
  const [newCoverUrl, setNewCoverUrl] = useState("");
  const [steps, setSteps] = useState<StepDraft[]>(() => existing?.steps.map((step) => ({
    ...step,
    kind: step.kind ?? "exploration",
    attachments: [...(step.attachments ?? [])],
  })) ?? [newStep()]);
  const [draftTitle, setDraftTitle] = useState(existing?.title ?? "");
  const [draftCategory, setDraftCategory] = useState(existing?.category ?? "");
  const [draftLocation, setDraftLocation] = useState(existing?.location ?? "");
  const [rewardTitle, setRewardTitle] = useState(existing?.reward.title ?? "");
  const [dates, setDates] = useState({
    registrationStart: existing?.registrationStart ?? "",
    registrationEnd: existing?.registrationEnd ?? "",
    startDate: existing?.startDate ?? "",
    endDate: existing?.endDate ?? "",
  });
  const [activeSection, setActiveSection] = useState("exp-info");
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [uploadedCount, setUploadedCount] = useState(0);
  const objectUrls = useRef<string[]>([]);

  useEffect(() => {
    let active = true;
    void loadExpeditionCatalog().then((result) => {
      if (active) setCatalog(result);
    });
    return () => { active = false; };
  }, []);
  useEffect(() => () => {
    objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  if (!session || !activeMembership) return null;
  const basePath = getWorkspaceHome(activeMembership.workspace);
  if (expeditionId && !existing) return <Navigate to={`${basePath}/expeditions`} replace />;
  const actor: WorkflowActor = {
    userId: session.user.id,
    name: session.user.name,
    workspaceId: activeMembership.workspace.id,
    workspaceName: activeMembership.workspace.name,
    workspaceType: activeMembership.workspace.type,
    permissions: activeMembership.permissions,
  };
  const coverPreviews = [...coverUrls, ...localCovers.map(({ preview }) => preview)];
  const suggestedTitles = [
    ...catalog.titles,
    ...(draftCategory ? [`Explorateur de ${draftCategory}`, `Passeur de mémoire de ${draftCategory}`] : []),
    ...(draftLocation ? [`Gardien de la mémoire de ${draftLocation}`] : []),
  ];
  const value = (name: string, fallback = "") => formValues[name] ?? fallback;
  const informationValues = [
    value("title", existing?.title), value("subtitle", existing?.subtitle),
    value("category", existing?.category), value("type", existing?.type ?? "CULTURAL_JOURNEY"),
    value("difficulty", existing?.difficulty ?? "BEGINNER"), value("mode", existing?.mode ?? "HYBRID"),
    value("location", existing?.location), value("estimatedDuration", existing?.estimatedDuration),
    value("audience", existing?.audience), value("participantLimit", String(existing?.participantLimit ?? 50)),
    value("description", existing?.description),
  ];
  const calendarFields = [dates.registrationStart, dates.registrationEnd, dates.startDate, dates.endDate];
  const calendarInOrder = calendarFields.every(Boolean)
    && dates.registrationStart <= dates.registrationEnd
    && dates.registrationEnd < dates.startDate
    && dates.startDate <= dates.endDate;
  const stepFields = steps.flatMap((step) => [step.title, step.description, step.content, step.task, step.checkpoint]);
  const hasPrerequisite = Object.keys(formValues).length
    ? ["minimumLevel", "previousExpedition", "requiredQuiz", "passportRequirement", "ageRange", "requiredBadge", "requiredKnowledge"].some((name) => value(name) && value(name) !== "0")
    : Boolean(existing && Object.values(existing.prerequisites).some(Boolean));
  const progressSections: ExpeditionProgressSection[] = [
    { id: "exp-info", label: "Informations", completed: informationValues.filter(Boolean).length, total: informationValues.length },
    { id: "exp-covers", label: "Couvertures", completed: Number(coverPreviews.length > 0), total: 1 },
    { id: "exp-calendar", label: "Inscriptions et dates", completed: calendarInOrder ? 4 : Math.min(calendarFields.filter(Boolean).length, 3), total: 4 },
    { id: "exp-prerequisites", label: "Prérequis", completed: Number(hasPrerequisite), total: 1, optional: true },
    { id: "exp-journey", label: "Parcours et ressources", completed: stepFields.filter((field) => field.trim()).length, total: stepFields.length },
    { id: "exp-rewards", label: "Récompenses", completed: Number(value("rewardPoints", String(existing?.reward.points ?? 100)) !== "") + Number(value("rewardProgression", String(existing?.reward.progression ?? 10)) !== ""), total: 2 },
  ];

  function addCovers(files: FileList | null) {
    const chosen = [...(files ?? [])];
    if (chosen.some((file) => !file.type.startsWith("image/"))) {
      notifyError("Images non acceptées", "Choisissez des fichiers JPG, PNG ou WebP.");
      return;
    }
    if (coverPreviews.length + chosen.length > 3) {
      notifyError("Trois couvertures maximum", "Retirez une image avant d’en ajouter une autre.");
      return;
    }
    setLocalCovers((current) => [...current, ...chosen.map((file) => {
      const preview = URL.createObjectURL(file);
      objectUrls.current.push(preview);
      return { file, preview };
    })]);
  }

  function addCoverUrl() {
    if (coverPreviews.length >= 3) return;
    try {
      const url = new URL(newCoverUrl);
      if (!["http:", "https:"].includes(url.protocol)) throw new Error();
      setCoverUrls((current) => [...current, url.toString()]);
      setNewCoverUrl("");
    } catch {
      notifyError("Lien invalide", "Utilisez une adresse HTTPS ou HTTP valide.");
    }
  }

  function changeStep(index: number, changes: Partial<StepDraft>) {
    setSteps((current) => current.map((step, position) => position === index
      ? { ...step, ...changes }
      : step));
  }

  function captureForm(form: HTMLFormElement) {
    const snapshot: Record<string, string> = {};
    for (const [name, entry] of new FormData(form)) {
      if (typeof entry === "string") snapshot[name] = entry.trim();
    }
    setFormValues(snapshot);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const form = new FormData(event.currentTarget);
    const registrationStart = inputText(form, "registrationStart");
    const registrationEnd = inputText(form, "registrationEnd");
    const startDate = inputText(form, "startDate");
    const endDate = inputText(form, "endDate");
    if (!(registrationStart <= registrationEnd && registrationEnd < startDate && startDate <= endDate)) {
      notifyError("Dates à corriger", "Les inscriptions doivent ouvrir, puis fermer avant le début de l’expédition. La fin de l’expédition suit son début.");
      document.getElementById("reg-end")?.focus();
      setActiveSection("exp-calendar");
      return;
    }
    const confirmed = await requestAdminConfirmation({
      title: existing ? "Enregistrer les modifications de l’expédition ?" : "Créer ce brouillon d’expédition ?",
      description: `HERITIA enregistrera ${steps.length} étape(s), ${coverPreviews.length} image(s) de couverture et les ressources associées.`,
      confirmLabel: existing ? "Enregistrer" : "Créer le brouillon",
    });
    if (!confirmed) return;

    setSaving(true);
    setUploadedCount(0);
    try {
      const upload = async (file: File) => {
        const url = await uploadExpeditionMedia(file);
        setUploadedCount((count) => count + 1);
        return url;
      };
      const uploadedCovers: string[] = [];
      for (const { file } of localCovers) uploadedCovers.push(await upload(file));
      const coverImages = [...coverUrls, ...uploadedCovers];
      const readySteps: ExpeditionStep[] = [];
      for (const step of steps) {
        const attachments: ExpeditionAttachment[] = [];
        for (const { file, ...attachment } of step.attachments) {
          attachments.push({ ...attachment, url: file ? await upload(file) : attachment.url });
        }
        readySteps.push({ ...step, attachments });
      }
      const input: ExpeditionDraftInput = {
        title: inputText(form, "title"),
        subtitle: inputText(form, "subtitle"),
        description: inputText(form, "description"),
        coverName: coverImages[0] ?? "",
        coverImages,
        category: inputText(form, "category"),
        type: inputText(form, "type"),
        difficulty: inputText(form, "difficulty") as ExpeditionDifficulty,
        estimatedDuration: inputText(form, "estimatedDuration"),
        startDate,
        endDate,
        registrationStart,
        registrationEnd,
        location: inputText(form, "location"),
        mode: inputText(form, "mode") as ExpeditionMode,
        participantLimit: Number(form.get("participantLimit") ?? 0),
        audience: inputText(form, "audience"),
        prerequisites: {
          minimumLevel: Number(form.get("minimumLevel") ?? 0) || undefined,
          previousExpedition: inputText(form, "previousExpedition") || undefined,
          requiredQuiz: inputText(form, "requiredQuiz") || undefined,
          passportRequirement: inputText(form, "passportRequirement") || undefined,
          ageRange: inputText(form, "ageRange") || undefined,
          institutionMembership: form.get("institutionMembership") === "on",
          requiredBadge: inputText(form, "requiredBadge") || undefined,
          requiredKnowledge: inputText(form, "requiredKnowledge") || undefined,
        },
        steps: readySteps,
        reward: {
          points: Number(form.get("rewardPoints") ?? 0),
          badge: inputText(form, "rewardBadge") || undefined,
          title: rewardTitle.trim() || undefined,
          passportStamp: inputText(form, "passportStamp") || undefined,
          progression: Number(form.get("rewardProgression") ?? 0),
          unlock: inputText(form, "rewardUnlock") || undefined,
        },
      };
      const saved = existing
        ? await expeditionService.update(existing.id, input, actor, true)
        : await expeditionService.create(input, actor, true);
      notifySuccess(existing ? "Expédition mise à jour" : "Expédition créée", "Le parcours est enregistré comme brouillon privé.");
      navigate(`${basePath}/expeditions/${saved.id}`);
    } catch (error) {
      notifyError("L’expédition n’a pas été enregistrée", error instanceof Error ? error.message : undefined);
    } finally {
      setSaving(false);
    }
  }

  const totalFiles = localCovers.length + steps.reduce((sum, step) => sum + step.attachments.filter((attachment) => attachment.file).length, 0);
  return <form onSubmit={(event) => void save(event)} onInput={(event) => captureForm(event.currentTarget)} onChange={(event) => captureForm(event.currentTarget)} onFocusCapture={(event) => { const id = event.target.closest("[data-expedition-section]")?.id; if (id) setActiveSection(id); }} className="space-y-6 pb-24">
    <div className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-start sm:justify-between">
      <div><Link to={`${basePath}/expeditions`} className="mb-3 inline-flex items-center gap-2 text-sm font-medium"><ArrowLeft className="mr-2 inline size-4" />Expéditions</Link><p className="text-xs font-semibold uppercase tracking-wide text-primary">Concepteur d’expédition</p><h1 className="mt-2 text-2xl font-semibold">{existing ? "Modifier l’expédition" : "Créer une expédition"}</h1><p className="mt-2 text-sm text-muted-foreground">Composez un parcours à partir de lieux, d’activités et de ressources vérifiables.</p></div>
      <Button type="submit" disabled={saving}><Save /> {saving ? "Enregistrement…" : "Enregistrer le brouillon"}</Button>
    </div>

    <div className="grid min-w-0 gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
      <ExpeditionProgressPanel sections={progressSections} active={activeSection} onSelect={setActiveSection} />
      <div className="min-w-0 space-y-6">

    <Section id="exp-info" title="Informations essentielles" description="Choisissez un lieu de RDC ou saisissez librement un autre lieu.">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Titre" id="exp-title"><Input id="exp-title" name="title" required minLength={3} defaultValue={existing?.title} onChange={(event) => setDraftTitle(event.target.value)} /></Field>
        <Field label="Sous-titre" id="exp-subtitle"><Input id="exp-subtitle" name="subtitle" required minLength={3} defaultValue={existing?.subtitle} /></Field>
        <Field label="Catégorie" id="exp-category"><Input id="exp-category" name="category" required defaultValue={existing?.category} onChange={(event) => setDraftCategory(event.target.value)} /></Field>
        <Field label="Type de parcours" id="exp-type"><Select id="exp-type" name="type" defaultValue={existing?.type ?? "CULTURAL_JOURNEY"}><option value="CULTURAL_JOURNEY">Voyage culturel</option><option value="EVENT_EXPEDITION">Événement</option><option value="COMMUNITY_EXPEDITION">Communauté</option><option value="DOCUMENTARY_JOURNEY">Parcours documentaire</option></Select></Field>
        <Field label="Difficulté" id="exp-difficulty"><Select id="exp-difficulty" name="difficulty" defaultValue={existing?.difficulty ?? "BEGINNER"}><option value="BEGINNER">Débutant</option><option value="INTERMEDIATE">Intermédiaire</option><option value="ADVANCED">Avancé</option></Select></Field>
        <Field label="Mode" id="exp-mode"><Select id="exp-mode" name="mode" defaultValue={existing?.mode ?? "HYBRID"}><option value="REMOTE">À distance</option><option value="PHYSICAL">Sur place</option><option value="HYBRID">Hybride</option></Select></Field>
        <Field label="Lieu" id="exp-location"><Input id="exp-location" name="location" list="congo-places" required defaultValue={existing?.location} onChange={(event) => setDraftLocation(event.target.value)} placeholder="Choisir ou écrire un lieu" /><datalist id="congo-places">{congoPlaces.map((place) => <option key={place} value={place} />)}</datalist></Field>
        <Field label="Durée estimée" id="exp-duration"><Input id="exp-duration" name="estimatedDuration" required defaultValue={existing?.estimatedDuration} placeholder="2 h 30" /></Field>
        <Field label="Public" id="exp-audience"><Input id="exp-audience" name="audience" list="exp-audiences" required defaultValue={existing?.audience} placeholder="Choisir ou écrire un public" /><datalist id="exp-audiences">{audiences.map((audience) => <option key={audience} value={audience} />)}</datalist></Field>
        <Field label="Nombre maximal de participants" id="exp-limit"><Input id="exp-limit" name="participantLimit" type="number" min="1" required defaultValue={existing?.participantLimit ?? 50} /></Field>
      </div>
      <Field label="Description" id="exp-description"><Textarea id="exp-description" name="description" required minLength={10} defaultValue={existing?.description} className="min-h-28" /></Field>
    </Section>

    <Section id="exp-covers" title="Couvertures" description="Choisissez jusqu’à trois images. Elles défileront automatiquement sur la fiche de l’expédition dans Admin et sur HERITIA Web.">
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-4">
          <Field label="Images depuis votre appareil" id="exp-cover-files"><Input id="exp-cover-files" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => { addCovers(event.target.files); event.target.value = ""; }} /><p className="text-xs text-muted-foreground">JPG, PNG ou WebP, 5 Mo maximum par image.</p></Field>
          <div className="flex gap-2"><Input aria-label="Adresse d’une image existante" type="url" value={newCoverUrl} onChange={(event) => setNewCoverUrl(event.target.value)} placeholder="Ou coller l’URL d’une image" /><Button type="button" variant="outline" onClick={addCoverUrl} disabled={!newCoverUrl || coverPreviews.length >= 3}>Ajouter</Button></div>
          <div className="flex flex-wrap gap-2">{coverPreviews.map((url, index) => <Button key={`${url}-${index}`} type="button" size="sm" variant="outline" onClick={() => index < coverUrls.length ? setCoverUrls((current) => current.filter((_, position) => position !== index)) : setLocalCovers((current) => current.filter((_, position) => position !== index - coverUrls.length))}>Image {index + 1} · Retirer</Button>)}</div>
        </div>
        <div className="space-y-2"><p className="text-sm font-medium">Aperçu de la couverture Admin</p><ExpeditionImageCarousel images={coverPreviews} alt={`Aperçu de ${draftTitle || "l’expédition"}`} className="relative aspect-video rounded-xl border" /></div>
      </div>
    </Section>

    <Section id="exp-calendar" title="Inscriptions puis expédition" description="Ouvrez et clôturez les inscriptions avant le premier jour de l’expédition.">
      <div className="space-y-3"><h3 className="text-sm font-semibold text-primary">1. Période d’inscription</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Début des inscriptions" id="reg-start"><Input id="reg-start" name="registrationStart" type="date" value={dates.registrationStart} max={dates.registrationEnd || shiftDate(dates.startDate, -1)} onChange={(event) => setDates((current) => ({ ...current, registrationStart: event.target.value }))} required /></Field>
          <Field label="Fin des inscriptions" id="reg-end"><Input id="reg-end" name="registrationEnd" type="date" value={dates.registrationEnd} min={dates.registrationStart || undefined} max={shiftDate(dates.startDate, -1)} onChange={(event) => setDates((current) => ({ ...current, registrationEnd: event.target.value }))} required /></Field>
        </div>
      </div>
      <div className="space-y-3 border-t pt-4"><h3 className="text-sm font-semibold text-primary">2. Dates de l’expédition</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Début de l’expédition" id="exp-start"><Input id="exp-start" name="startDate" type="date" value={dates.startDate} min={shiftDate(dates.registrationEnd, 1)} max={dates.endDate || undefined} onChange={(event) => setDates((current) => ({ ...current, startDate: event.target.value }))} required /></Field>
          <Field label="Fin de l’expédition" id="exp-end"><Input id="exp-end" name="endDate" type="date" value={dates.endDate} min={dates.startDate || undefined} onChange={(event) => setDates((current) => ({ ...current, endDate: event.target.value }))} required /></Field>
        </div>
      </div>
      {!calendarInOrder && calendarFields.every(Boolean) ? <p className="text-sm text-destructive" role="alert">Corrigez l’ordre des dates avant d’enregistrer.</p> : null}
    </Section>

    <Section id="exp-prerequisites" title="Éligibilité et prérequis" description="Les choix publiés sur HERITIA Web sont proposés quand ils existent. Les références libres doivent être vérifiées avant publication.">
      {catalog.unavailable ? <p className="rounded-lg bg-warning/10 p-3 text-sm">Le catalogue public est momentanément indisponible. Les champs libres restent accessibles.</p> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Niveau minimal" id="min-level"><Select id="min-level" name="minimumLevel" defaultValue={existing?.prerequisites.minimumLevel ?? 0}><option value="0">Aucun niveau requis</option><option value="1">Niveau 1 — niveau actuellement exposé dans Web</option>{existing?.prerequisites.minimumLevel && existing.prerequisites.minimumLevel > 1 ? <option value={existing.prerequisites.minimumLevel}>Niveau {existing.prerequisites.minimumLevel} (existant)</option> : null}</Select></Field>
        <Field label="Tranche d’âge" id="age-range"><Input id="age-range" name="ageRange" list="age-options" defaultValue={existing?.prerequisites.ageRange} /><datalist id="age-options"><option value="Tous les âges" /><option value="6–12 ans" /><option value="13–17 ans" /><option value="18 ans et plus" /></datalist></Field>
        <Field label="Expédition précédente" id="previous-expedition"><Input id="previous-expedition" name="previousExpedition" list="published-expeditions" defaultValue={existing?.prerequisites.previousExpedition} placeholder={catalog.expeditions.length ? "Choisir un parcours publié" : "Aucune expédition publiée"} /><datalist id="published-expeditions">{catalog.expeditions.filter((item) => item.id !== existing?.id).map((item) => <option key={item.id} value={item.id} label={item.title} />)}</datalist></Field>
        <Field label="Quiz requis" id="required-quiz"><Input id="required-quiz" name="requiredQuiz" defaultValue={existing?.prerequisites.requiredQuiz} placeholder="Référence d’un quiz vérifié" /><p className="text-xs text-muted-foreground">Aucun quiz vérifié n’est actuellement publié dans HERITIA Web.</p></Field>
        <Field label="Condition du passeport" id="passport-requirement"><Input id="passport-requirement" name="passportRequirement" list="passport-options" defaultValue={existing?.prerequisites.passportRequirement} placeholder="Choisir un tampon publié ou préciser" /><datalist id="passport-options">{catalog.passportStamps.map((item) => <option key={item} value={item} />)}</datalist></Field>
        <Field label="Badge requis" id="required-badge"><Input id="required-badge" name="requiredBadge" list="badge-options" defaultValue={existing?.prerequisites.requiredBadge} placeholder="Choisir un badge publié ou préciser" /></Field>
        <Field label="Connaissances requises" id="required-knowledge"><Input id="required-knowledge" name="requiredKnowledge" list="knowledge-options" defaultValue={existing?.prerequisites.requiredKnowledge} placeholder="Article publié ou description libre" /><datalist id="knowledge-options">{catalog.knowledge.map((item) => <option key={item.id} value={item.title} />)}</datalist></Field>
      </div>
      <label className="flex items-center gap-3 rounded-lg border p-3 text-sm"><input type="checkbox" name="institutionMembership" defaultChecked={existing?.prerequisites.institutionMembership} /> Adhésion à l’institution requise</label>
    </Section>

    <Section id="exp-journey" title="Parcours et points de contrôle" description="Ajoutez autant d’étapes que nécessaire, choisissez un modèle d’activité et joignez des livres, vidéos, liens ou images.">
      <div className="flex flex-wrap items-center gap-2"><Label htmlFor="activity-template">Ajouter une activité</Label><select id="activity-template" className="h-10 rounded-lg border bg-card px-3 text-sm" defaultValue="" onChange={(event) => { const template = activityTemplates.find((item) => item.id === event.target.value); if (template) setSteps((current) => [...current, newStep(template)]); event.target.value = ""; }}><option value="" disabled>Choisir un modèle</option>{activityTemplates.map((template) => <option key={template.id} value={template.id}>{template.label}</option>)}</select><Button type="button" variant="outline" onClick={() => setSteps((current) => [...current, newStep()])}><Plus /> Étape libre</Button></div>
      <div className="space-y-5">{steps.map((step, index) => <StepEditor key={step.id} step={step} index={index} catalog={catalog} onChange={(changes) => changeStep(index, changes)} onRemove={() => setSteps((current) => current.filter((_, position) => position !== index))} canRemove={steps.length > 1} />)}</div>
    </Section>

    <Section id="exp-rewards" title="Récompenses de fin" description="Réutilisez les récompenses publiées ou préparez de nouvelles propositions à valider.">
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Points" id="reward-points"><Input id="reward-points" name="rewardPoints" type="number" min="0" defaultValue={existing?.reward.points ?? 100} /></Field><Field label="Progression" id="reward-progression"><Input id="reward-progression" name="rewardProgression" type="number" min="0" max="100" defaultValue={existing?.reward.progression ?? 10} /></Field><Field label="Badge" id="reward-badge"><Input id="reward-badge" name="rewardBadge" list="badge-options" defaultValue={existing?.reward.badge} placeholder="Badge publié ou nouveau nom" /><datalist id="badge-options">{catalog.badges.map((item) => <option key={item} value={item} />)}</datalist></Field><Field label="Tampon du passeport" id="passport-stamp"><Input id="passport-stamp" name="passportStamp" list="passport-options" defaultValue={existing?.reward.passportStamp} placeholder="Tampon publié ou nouveau nom" /></Field><Field label="Titre du participant" id="reward-title"><Input id="reward-title" name="rewardTitle" list="title-options" value={rewardTitle} onChange={(event) => setRewardTitle(event.target.value)} placeholder="Choisir ou écrire un titre" /><datalist id="title-options">{suggestedTitles.map((item) => <option key={item} value={item} />)}</datalist><div className="flex flex-wrap gap-2">{suggestedTitles.slice(-3).map((title) => <Button key={title} type="button" size="sm" variant="outline" onClick={() => setRewardTitle(title)}>{title}</Button>)}</div></Field><Field label="Expérience déverrouillée" id="reward-unlock"><Input id="reward-unlock" name="rewardUnlock" defaultValue={existing?.reward.unlock} placeholder="Une ressource ou un parcours publié" /></Field></div>
      <p className="text-xs text-muted-foreground">Les titres ci-dessus sont des suggestions locales fondées sur le thème et le lieu. Le Gardien de la mémoire ne dispose pas encore d’un service de génération connecté à ce formulaire.</p>
    </Section>
      </div>
    </div>
    <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 px-4 py-3 backdrop-blur lg:pl-72"><div className="mx-auto flex max-w-6xl items-center justify-end gap-3"><span className="mr-auto text-xs text-muted-foreground" role="status">{saving && totalFiles ? `Envoi des fichiers : ${uploadedCount}/${totalFiles}` : ""}</span><Button type="button" variant="outline" disabled={saving} onClick={() => navigate(-1)}>Annuler</Button><Button type="submit" disabled={saving}><Save /> {saving ? "Enregistrement…" : "Enregistrer le brouillon"}</Button></div></div>
  </form>;
}

function StepEditor({ step, index, catalog, onChange, onRemove, canRemove }: {
  step: StepDraft;
  index: number;
  catalog: ExpeditionCatalog;
  onChange: (changes: Partial<StepDraft>) => void;
  onRemove: () => void;
  canRemove: boolean;
}) {
  const [mapOpen, setMapOpen] = useState(index === 0);
  const set = <K extends keyof StepDraft>(key: K, value: StepDraft[K]) => onChange({ [key]: value });
  const changeAttachment = (position: number, changes: Partial<AttachmentDraft>) => onChange({
    attachments: step.attachments.map((item, current) => current === position ? { ...item, ...changes } : item),
  });
  return <div className="space-y-4 rounded-xl border p-4">
    <div className="flex items-center justify-between gap-3"><h3 className="font-semibold">Étape {index + 1} · {step.title}</h3>{canRemove ? <Button type="button" variant="ghost" size="sm" onClick={onRemove}><Trash2 /> Retirer</Button> : null}</div>
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Type d’activité" id={`step-kind-${step.id}`}><Select id={`step-kind-${step.id}`} value={step.kind ?? "exploration"} onChange={(event) => set("kind", event.target.value as StepDraft["kind"])}><option value="orientation">Orientation</option><option value="reading">Lecture</option><option value="exploration">Exploration</option><option value="reflection">Réflexion / quiz</option></Select></Field>
      <Field label="Titre de l’étape" id={`step-title-${step.id}`}><Input id={`step-title-${step.id}`} required minLength={2} value={step.title} onChange={(event) => set("title", event.target.value)} /></Field>
      <Field label="Lieu de l’étape" id={`step-location-${step.id}`}><Input id={`step-location-${step.id}`} list="congo-places" value={step.location ?? ""} onChange={(event) => set("location", event.target.value)} /></Field>
      <Field label="Quiz associé" id={`step-quiz-${step.id}`}><Input id={`step-quiz-${step.id}`} value={step.quiz ?? ""} onChange={(event) => set("quiz", event.target.value)} placeholder="Référence d’un quiz validé" /></Field>
    </div>
    <Field label="Description" id={`step-description-${step.id}`}><Textarea id={`step-description-${step.id}`} required minLength={2} value={step.description} onChange={(event) => set("description", event.target.value)} /></Field>
    <Field label="Contenu pédagogique" id={`step-content-${step.id}`}><Textarea id={`step-content-${step.id}`} required minLength={2} value={step.content} onChange={(event) => set("content", event.target.value)} /></Field>
    <div className="grid gap-4 sm:grid-cols-2"><Field label="Tâche du participant" id={`step-task-${step.id}`}><Textarea id={`step-task-${step.id}`} required minLength={2} value={step.task} onChange={(event) => set("task", event.target.value)} /></Field><Field label="Point de contrôle" id={`step-checkpoint-${step.id}`}><Textarea id={`step-checkpoint-${step.id}`} required minLength={2} value={step.checkpoint} onChange={(event) => set("checkpoint", event.target.value)} /></Field></div>
    <div className="space-y-3 border-t pt-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><h4 className="font-medium">Position du point de contrôle</h4><p className="text-xs text-muted-foreground">La carte est centrée sur la RDC et pourra utiliser le futur fond HERITIA.</p></div><div className="flex flex-wrap gap-2"><Button type="button" variant="outline" size="sm" onClick={() => setMapOpen((open) => !open)}>{mapOpen ? "Masquer la carte" : "Afficher la carte"}</Button>{step.latitude !== undefined && step.longitude !== undefined ? <Button type="button" variant="outline" size="sm" onClick={() => onChange({ latitude: undefined, longitude: undefined })}>Effacer le point</Button> : null}</div></div>
      {mapOpen ? <RdcLocationPicker latitude={step.latitude} longitude={step.longitude} onChange={(latitude, longitude) => onChange({ latitude, longitude })} /> : null}
      <p className="text-xs text-muted-foreground" aria-live="polite">{step.latitude !== undefined && step.longitude !== undefined ? `Point choisi : ${Math.abs(step.latitude).toFixed(5)}° ${step.latitude >= 0 ? "N" : "S"}, ${Math.abs(step.longitude).toFixed(5)}° ${step.longitude >= 0 ? "E" : "O"}` : "Aucun point choisi pour cette étape."}</p>
      <details className="rounded-lg border p-3 text-sm"><summary className="cursor-pointer font-medium">Saisie précise ou accessible des coordonnées</summary><div className="mt-3 grid gap-4 sm:grid-cols-2"><Field label="Latitude" id={`latitude-${step.id}`}><Input id={`latitude-${step.id}`} type="number" step="any" min="-90" max="90" value={step.latitude ?? ""} onChange={(event) => set("latitude", event.target.value ? Number(event.target.value) : undefined)} /></Field><Field label="Longitude" id={`longitude-${step.id}`}><Input id={`longitude-${step.id}`} type="number" step="any" min="-180" max="180" value={step.longitude ?? ""} onChange={(event) => set("longitude", event.target.value ? Number(event.target.value) : undefined)} /></Field></div></details>
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Identifiant de carte" id={`map-${step.id}`}><Input id={`map-${step.id}`} value={step.mapResourceId ?? ""} onChange={(event) => set("mapResourceId", event.target.value)} /></Field><Field label="Identifiant du lieu" id={`place-${step.id}`}><Input id={`place-${step.id}`} value={step.placeId ?? ""} onChange={(event) => set("placeId", event.target.value)} /></Field><Field label="Récompense d’étape" id={`step-reward-${step.id}`}><Input id={`step-reward-${step.id}`} value={step.reward ?? ""} onChange={(event) => set("reward", event.target.value)} /></Field><Field label="Condition de déverrouillage" id={`unlock-${step.id}`}><Input id={`unlock-${step.id}`} value={step.unlockCondition ?? ""} onChange={(event) => set("unlockCondition", event.target.value)} /></Field></div>
    </div>
    <div className="space-y-3 border-t pt-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><h4 className="font-medium">Ressources à explorer</h4><p className="text-xs text-muted-foreground">{step.attachments.length} document(s), média(s) ou lien(s) ; aucun plafond de nombre.</p></div><Button type="button" variant="outline" size="sm" onClick={() => set("attachments", [...step.attachments, { id: crypto.randomUUID(), kind: "LINK", title: "", url: "" }])}><Plus /> Ajouter un lien</Button></div>
      <label className="block space-y-2 text-sm font-medium">Choisir plusieurs documents, vidéos ou images
        <Input type="file" multiple accept="image/jpeg,image/png,image/webp,application/pdf,video/mp4" onChange={(event) => { const files = [...(event.target.files ?? [])]; if (files.length) set("attachments", [...step.attachments, ...files.map((file) => ({ id: crypto.randomUUID(), kind: file.type === "application/pdf" ? "BOOK" as const : file.type === "video/mp4" ? "VIDEO" as const : "IMAGE" as const, title: file.name, url: "", file }))]); event.target.value = ""; }} />
      </label>
      {catalog.knowledge.length ? <select aria-label={`Associer un article publié à l’étape ${index + 1}`} defaultValue="" className="h-10 w-full rounded-lg border bg-card px-3 text-sm" onChange={(event) => { const item = catalog.knowledge.find((entry) => entry.id === event.target.value); if (item) set("attachments", [...step.attachments, { id: crypto.randomUUID(), kind: "LINK", title: item.title, url: item.url }]); event.target.value = ""; }}><option value="">Associer un article déjà publié</option>{catalog.knowledge.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select> : null}
      {step.attachments.map((attachment, position) => <div key={attachment.id} className="grid gap-2 rounded-lg bg-muted/30 p-3 sm:grid-cols-[130px_minmax(0,1fr)_minmax(0,1fr)_auto]"><select aria-label="Type de ressource" className="h-10 rounded-lg border bg-card px-2 text-sm" value={attachment.kind} onChange={(event) => changeAttachment(position, { kind: event.target.value as AttachmentDraft["kind"] })}><option value="BOOK">Livre / PDF</option><option value="VIDEO">Vidéo</option><option value="LINK">Lien</option><option value="IMAGE">Image</option></select><Input aria-label="Titre de la ressource" placeholder="Titre de la ressource" required minLength={2} value={attachment.title} onChange={(event) => changeAttachment(position, { title: event.target.value })} /><div className="space-y-2"><Input aria-label="Lien de la ressource" type="url" placeholder="https://…" required={!attachment.file} value={attachment.url} onChange={(event) => changeAttachment(position, { url: event.target.value, file: undefined })} /><Input aria-label="Ou choisir un fichier" type="file" accept="image/jpeg,image/png,image/webp,application/pdf,video/mp4" onChange={(event) => { const file = event.target.files?.[0]; if (file) changeAttachment(position, { file, title: attachment.title || file.name, kind: file.type === "application/pdf" ? "BOOK" : file.type === "video/mp4" ? "VIDEO" : "IMAGE" }); }} />{attachment.file ? <p className="text-xs text-muted-foreground">{attachment.file.name} sera envoyé à l’enregistrement.</p> : null}</div><Button type="button" variant="ghost" size="icon" aria-label="Retirer la ressource" onClick={() => set("attachments", step.attachments.filter((_, current) => current !== position))}><Trash2 /></Button></div>)}
    </div>
  </div>;
}

function Section({ id, title, description, children }: { id: string; title: string; description: string; children: React.ReactNode }) { return <section id={id} data-expedition-section className="scroll-mt-24 space-y-4 rounded-2xl border bg-card p-5"><div><h2 className="text-lg font-semibold">{title}</h2><p className="mt-1 text-sm text-muted-foreground">{description}</p></div>{children}</section>; }
function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) { return <div className="space-y-2"><Label htmlFor={id}>{label}</Label>{children}</div>; }
function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) { return <select {...props} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" />; }
