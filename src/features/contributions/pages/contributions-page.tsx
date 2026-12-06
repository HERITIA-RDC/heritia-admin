import {
  Archive,
  Eye,
  FilePlus2,
  Filter,
  Pencil,
  Plus,
  Search,
  Send,
} from "lucide-react";
import {
  type ChangeEvent,
  type FormEvent,
  useEffect,
  useState,
} from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "@/features/authentication/use-auth";
import type { WorkflowActor } from "@/features/content-governance/types";
import { ContributionDetail } from "@/features/contributions/components/contribution-detail";
import { WorkflowBadge } from "@/features/contributions/components/workflow-badge";
import type {
  Contribution,
  ContributionDraftInput,
  ContentImpact,
  ContributionType,
  HeritiaRelationType,
  MediaItem,
  MediaType,
} from "@/features/contributions/types";
import { contributionService } from "@/services/contributions/contribution.service";
import { notifyError, notifySuccess } from "@/shared/components/feedback/notifications";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { ConfirmDialog } from "@/shared/components/overlays/confirm-dialog";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { Textarea } from "@/shared/components/ui/textarea";
import { formatDateTime } from "@/shared/utils/date";
import { normalizeSearchText } from "@/shared/utils/normalize-search-text";

const contributionTypes: readonly { value: ContributionType; label: string }[] = [
  { value: "ARTICLE", label: "Article" },
  { value: "MUSEUM_OBJECT", label: "Objet de musée" },
  { value: "RESEARCH", label: "Recherche" },
  { value: "EDUCATIONAL_RESOURCE", label: "Ressource pédagogique" },
  { value: "PARK_OBSERVATION", label: "Observation de parc" },
  { value: "HERITAGE_RECORD", label: "Fiche patrimoine" },
  { value: "STORY", label: "Récit" },
  { value: "ARCHIVE", label: "Archive" },
  { value: "NATURAL_HERITAGE", label: "Patrimoine naturel" },
  { value: "EXPEDITION", label: "Expédition" },
  { value: "COMMUNITY_CONTRIBUTION", label: "Contribution communautaire" },
  { value: "EVENT", label: "Événement" },
  { value: "MULTIMEDIA_REPORT", label: "Reportage multimédia" },
];

const defaultTypeByWorkspace = {
  HERITIA: "ARTICLE",
  SCHOOL: "EDUCATIONAL_RESOURCE",
  UNIVERSITY: "RESEARCH",
  MUSEUM: "MUSEUM_OBJECT",
  NATIONAL_PARK: "PARK_OBSERVATION",
  EXPERT: "ARTICLE",
} as const satisfies Record<string, ContributionType>;

function toLines(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function toTags(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function mediaType(file: File): MediaType {
  if (file.type.startsWith("image/")) return "IMAGE";
  if (file.type.startsWith("video/")) return "VIDEO";
  if (file.type.startsWith("audio/")) return "AUDIO";
  if (file.type === "application/pdf") return "PDF";
  return "DOCUMENT";
}

export function ContributionsPage() {
  const { session, activeMembership } = useAuth();
  const [searchParams] = useSearchParams();
  const [contributions, setContributions] = useState(contributionService.list());
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState(searchParams.get("status") ?? "ALL");
  const [type, setType] = useState("ALL");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Contribution | null>(null);
  const [selected, setSelected] = useState<Contribution | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<Contribution | null>(null);
  const [files, setFiles] = useState<readonly MediaItem[]>([]);

  useEffect(() => {
    const refresh = () => setContributions(contributionService.list());
    window.addEventListener("heritia:contributions-updated", refresh);
    return () => window.removeEventListener("heritia:contributions-updated", refresh);
  }, []);

  if (!session || !activeMembership) return null;
  const currentSession = session;
  const currentMembership = activeMembership;
  const isPlatform = activeMembership.workspace.type === "HERITIA";
  const canCreate = activeMembership.permissions.includes("articles.create");
  const canSubmit = activeMembership.permissions.includes("articles.submit");
  const actor: WorkflowActor = {
    userId: session.user.id,
    name: session.user.name,
    workspaceId: activeMembership.workspace.id,
    workspaceName: activeMembership.workspace.name,
    workspaceType: activeMembership.workspace.type,
    permissions: activeMembership.permissions,
  };
  const scoped = isPlatform
    ? contributions
    : contributions.filter((item) => item.workspaceId === activeMembership.workspace.id);
  const visible = scoped.filter((item) => item.status !== "ARCHIVED");

  const needle = normalizeSearchText(query);
  const filtered = visible.filter((item) => {
    const haystack = normalizeSearchText(
      `${item.title} ${item.category} ${item.contributorName} ${item.workspaceName}`,
    );
    return (!needle || haystack.includes(needle))
      && (status === "ALL" || item.status === status)
      && (type === "ALL" || item.type === type);
  });

  function refreshSelection(id?: string) {
    const next = contributionService.list();
    setContributions(next);
    if (id) setSelected(next.find((item) => item.id === id) ?? null);
  }

  function openCreate() {
    setEditing(null);
    setFiles([]);
    setFormOpen(true);
  }

  function openEdit(item: Contribution) {
    setEditing(item);
    setFiles(item.media);
    setSelected(null);
    setFormOpen(true);
  }

  function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(event.target.files ?? []);
    // Les File restent en mémoire ; seules ces métadonnées légères sont persistées.
    setFiles(selectedFiles.map((file) => ({
      id: `media-${crypto.randomUUID()}`,
      name: file.name,
      type: mediaType(file),
      mimeType: file.type || "application/octet-stream",
      size: file.size,
      status: "LOCAL_PREVIEW",
    })));
  }

  function saveDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const linkUrl = String(form.get("linkUrl") ?? "").trim();
    const input: ContributionDraftInput = {
      title: String(form.get("title") ?? "").trim(),
      subtitle: String(form.get("subtitle") ?? "").trim(),
      slug: String(form.get("slug") ?? "").trim(),
      shortDescription: String(form.get("shortDescription") ?? "").trim(),
      fullDescription: String(form.get("fullDescription") ?? "").trim(),
      type: String(form.get("type")) as ContributionType,
      category: String(form.get("category") ?? "").trim(),
      subcategory: String(form.get("subcategory") ?? "").trim(),
      location: String(form.get("location") ?? "").trim(),
      period: String(form.get("period") ?? "").trim(),
      contentDate: String(form.get("contentDate") ?? ""),
      language: String(form.get("language") ?? "fr"),
      impact: String(form.get("impact") ?? "INSTITUTIONAL") as ContentImpact,
      relations: form.getAll("relations").map(String) as HeritiaRelationType[],
      quizEnabled: form.get("quizEnabled") === "on",
      expeditionEnabled: form.get("expeditionEnabled") === "on",
      permanent: form.get("permanent") === "on",
      publishAt: String(form.get("publishAt") ?? "") || undefined,
      expireAt: String(form.get("expireAt") ?? "") || undefined,
      tags: toTags(form.get("tags")),
      references: toLines(form.get("references")),
      sources: toLines(form.get("sources")),
      links: linkUrl ? [{
        id: `link-${crypto.randomUUID()}`,
        label: String(form.get("linkLabel") ?? "Ressource externe").trim(),
        url: new URL(linkUrl).toString(),
      }] : [],
      media: files,
      internalNotes: String(form.get("internalNotes") ?? "").trim(),
    };

    if (editing) {
      contributionService.update(editing.id, input, actor);
      notifySuccess("Brouillon mis à jour", "Les changements sont enregistrés localement.");
    } else {
      contributionService.create(input, {
        contributorId: currentSession.user.id,
        contributorName: currentSession.user.name,
        institution: currentMembership.workspace.name,
        workspaceId: currentMembership.workspace.id,
        workspaceName: currentMembership.workspace.name,
        workspaceType: currentMembership.workspace.type,
      });
      notifySuccess("Brouillon créé", "Le contenu reste privé jusqu’à sa soumission.");
    }
    setFormOpen(false);
    setEditing(null);
    refreshSelection();
  }

  function submit(item: Contribution) {
    contributionService.transition(
      item.id,
      "SUBMITTED",
      actor,
      item.status === "REVISION_REQUIRED" ? "Soumis à nouveau" : "Soumis",
    );
    refreshSelection(item.id);
    notifySuccess("Contribution soumise", "HERITIA Admin peut maintenant l’examiner.");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={isPlatform ? "Tous les espaces" : "Production de contenu"}
        title="Contributions"
        description={isPlatform
          ? "Consultez toutes les contributions. Les décisions éditoriales restent dans le centre de validation."
          : "Créez, enrichissez, prévisualisez puis soumettez vos contenus à HERITIA."}
        actions={canCreate ? <Button onClick={openCreate}><Plus />Créer une contribution</Button> : undefined}
      />

      <Card>
        <CardContent className="p-4">
          <div className="grid gap-3 lg:grid-cols-[1fr_220px_220px]">
            <div className="relative">
              <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input value={query} onChange={(event) => setQuery(event.target.value)} className="pl-9" placeholder="Rechercher un titre, auteur, catégorie…" aria-label="Rechercher des contributions" />
            </div>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger aria-label="Filtrer par statut"><Filter /><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tous les statuts</SelectItem>
                <SelectItem value="DRAFT">Brouillons</SelectItem>
                <SelectItem value="SUBMITTED">Soumis</SelectItem>
                <SelectItem value="UNDER_REVIEW">En révision</SelectItem>
                <SelectItem value="APPROVED">Approuvés</SelectItem>
                <SelectItem value="PUBLISHED">Publiés</SelectItem>
                <SelectItem value="REVISION_REQUIRED">Révision demandée</SelectItem>
                <SelectItem value="REJECTED">Rejetés</SelectItem>
              </SelectContent>
            </Select>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger aria-label="Filtrer par type"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tous les types</SelectItem>
                {contributionTypes.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {filtered.length ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {filtered.map((item) => {
            const canEditItem = item.contributorId === session.user.id
              && ["DRAFT", "REVISION_REQUIRED"].includes(item.status);
            return (
              <Card key={item.id} className="overflow-hidden">
                <CardContent className="space-y-4 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold tracking-wide text-primary uppercase">{item.category} · {item.type.replaceAll("_", " ")}</p>
                      <h2 className="mt-2 text-lg font-semibold leading-6">{item.title}</h2>
                    </div>
                    <WorkflowBadge status={item.status} />
                  </div>
                  <p className="text-sm leading-6 text-muted-foreground">{item.shortDescription}</p>
                  <dl className="grid gap-3 border-y py-3 text-xs sm:grid-cols-2">
                    <div><dt className="text-muted-foreground">Contributeur</dt><dd className="mt-1 font-medium">{item.contributorName}</dd></div>
                    <div><dt className="text-muted-foreground">Espace</dt><dd className="mt-1 font-medium">{item.workspaceName}</dd></div>
                    <div><dt className="text-muted-foreground">Modifié</dt><dd className="mt-1 font-medium">{formatDateTime(item.updatedAt)}</dd></div>
                    <div><dt className="text-muted-foreground">Pièces jointes</dt><dd className="mt-1 font-medium">{item.media.length}</dd></div>
                  </dl>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" onClick={() => setSelected(item)}><Eye />Voir et prévisualiser</Button>
                    {canEditItem ? <Button variant="outline" size="sm" onClick={() => openEdit(item)}><Pencil />Modifier</Button> : null}
                    {canEditItem && canSubmit ? <Button size="sm" onClick={() => submit(item)}><Send />Soumettre</Button> : null}
                    {canEditItem && activeMembership.permissions.includes("articles.archive") ? <Button variant="ghost" size="sm" onClick={() => setArchiveTarget(item)}><Archive />Archiver</Button> : null}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState icon={FilePlus2} title="Aucune contribution" description="Aucun contenu ne correspond à ces filtres dans l’espace actif." action={canCreate ? <Button onClick={openCreate}><Plus />Créer un brouillon</Button> : undefined} />
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[92vh] max-w-4xl overflow-x-hidden overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Modifier la contribution" : "Nouvelle contribution"}</DialogTitle>
            <DialogDescription>Les fichiers restent en mémoire pour la prévisualisation ; seules leurs métadonnées sont conservées localement.</DialogDescription>
          </DialogHeader>
          <ContributionForm contribution={editing} files={files} workspaceType={activeMembership.workspace.type} onFiles={handleFiles} onSubmit={saveDraft} onCancel={() => setFormOpen(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[94vh] max-w-5xl overflow-x-hidden overflow-y-auto">
          {selected ? (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl">{selected.title}</DialogTitle>
                <DialogDescription>Vue complète de la contribution et de son historique.</DialogDescription>
              </DialogHeader>
              <div className="mt-5"><ContributionDetail contribution={selected} /></div>
              <DialogFooter>
                {selected.contributorId === session.user.id && ["DRAFT", "REVISION_REQUIRED"].includes(selected.status) ? <Button variant="outline" onClick={() => openEdit(selected)}><Pencil />Modifier</Button> : null}
                {selected.contributorId === session.user.id && ["DRAFT", "REVISION_REQUIRED"].includes(selected.status) && canSubmit ? <Button onClick={() => submit(selected)}><Send />Soumettre pour validation</Button> : null}
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onOpenChange={(open) => !open && setArchiveTarget(null)}
        title="Archiver cette contribution ?"
        description="Elle restera conservée avec son statut précédent et pourra être restaurée selon vos permissions."
        confirmLabel="Archiver"
        variant="destructive"
        onConfirm={async () => {
          if (!archiveTarget) return;
          try {
            await contributionService.archive(archiveTarget.id, actor, true);
            setArchiveTarget(null);
            refreshSelection();
            notifySuccess("Contribution archivée");
          } catch (error) {
            notifyError("La contribution n’a pas été archivée", error instanceof Error ? error.message : undefined);
          }
        }}
      />
    </div>
  );
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label htmlFor={htmlFor}>{label}</Label>{children}</div>;
}

function ContributionForm({ contribution, files, workspaceType, onFiles, onSubmit, onCancel }: {
  contribution: Contribution | null;
  files: readonly MediaItem[];
  workspaceType: string;
  onFiles: (event: ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
}) {
  const [step, setStep] = useState(0);
  const steps = [
    "Informations",
    "Contenu",
    "Sources et médias",
    "Relations HERITIA",
    "Publication",
    "Prévisualisation",
  ] as const;
  const relations: readonly { value: HeritiaRelationType; label: string }[] = [
    { value: "EXPLORER", label: "Explorer" },
    { value: "CHRONOLOGY", label: "Chronologie" },
    { value: "MUSEUM", label: "Musée" },
    { value: "PARK", label: "Parc" },
    { value: "MAP", label: "Carte" },
    { value: "EXPEDITION", label: "Expéditions" },
    { value: "QUIZ", label: "Quiz" },
    { value: "COMMUNITY", label: "Communautés" },
    { value: "GUARDIAN", label: "Gardien de la Mémoire" },
    { value: "PASSPORT", label: "Passeport culturel" },
    { value: "BADGE", label: "Badges" },
  ];

  return (
    <form className="mt-5 space-y-5" onSubmit={onSubmit}>
      <div className="rounded-xl border bg-muted/30 p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-wide text-primary uppercase">
              Étape {step + 1} / {steps.length}
            </p>
            <p className="mt-1 font-semibold">{steps[step]}</p>
          </div>
          <span className="text-xs text-muted-foreground">
            {Math.round(((step + 1) / steps.length) * 100)}%
          </span>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-[width]"
            style={{ width: `${((step + 1) / steps.length) * 100}%` }}
          />
        </div>
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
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

      <section className={step === 0 ? "space-y-5" : "hidden"}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Titre" htmlFor="contribution-title">
            <Input
              id="contribution-title"
              name="title"
              defaultValue={contribution?.title}
              required
              autoFocus
            />
          </Field>
          <Field label="Sous-titre" htmlFor="contribution-subtitle">
            <Input
              id="contribution-subtitle"
              name="subtitle"
              defaultValue={contribution?.subtitle}
            />
          </Field>
          <Field label="Slug" htmlFor="contribution-slug">
            <Input
              id="contribution-slug"
              name="slug"
              defaultValue={contribution?.slug}
              placeholder="généré à partir du titre si vide"
            />
          </Field>
          <Field label="Type de contenu" htmlFor="contribution-type">
            <select
              id="contribution-type"
              name="type"
              defaultValue={contribution?.type ?? defaultTypeByWorkspace[workspaceType as keyof typeof defaultTypeByWorkspace]}
              className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"
              required
            >
              {contributionTypes.map((item) => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Catégorie" htmlFor="contribution-category">
            <Input
              id="contribution-category"
              name="category"
              defaultValue={contribution?.category}
              required
            />
          </Field>
          <Field label="Sous-catégorie" htmlFor="contribution-subcategory">
            <Input
              id="contribution-subcategory"
              name="subcategory"
              defaultValue={contribution?.subcategory}
            />
          </Field>
          <Field label="Langue" htmlFor="contribution-language">
            <select
              id="contribution-language"
              name="language"
              defaultValue={contribution?.language ?? "fr"}
              className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"
            >
              <option value="fr">Français</option>
              <option value="ln">Lingala</option>
              <option value="sw">Swahili</option>
              <option value="kg">Kikongo</option>
              <option value="lua">Tshiluba</option>
            </select>
          </Field>
        </div>
        <Field label="Description courte" htmlFor="contribution-short">
          <Textarea
            id="contribution-short"
            name="shortDescription"
            defaultValue={contribution?.shortDescription}
            required
            maxLength={280}
          />
        </Field>
      </section>

      <section className={step === 1 ? "space-y-5" : "hidden"}>
        <Field label="Description complète" htmlFor="contribution-full">
          <Textarea
            id="contribution-full"
            name="fullDescription"
            defaultValue={contribution?.fullDescription}
            className="min-h-44"
            required
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Localisation" htmlFor="contribution-location">
            <Input
              id="contribution-location"
              name="location"
              defaultValue={contribution?.location}
            />
          </Field>
          <Field label="Période" htmlFor="contribution-period">
            <Input
              id="contribution-period"
              name="period"
              defaultValue={contribution?.period}
            />
          </Field>
          <Field label="Date" htmlFor="contribution-date">
            <Input
              id="contribution-date"
              name="contentDate"
              type="date"
              defaultValue={contribution?.contentDate ?? new Date().toISOString().slice(0, 10)}
            />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Portée" htmlFor="contribution-impact">
            <select
              id="contribution-impact"
              name="impact"
              defaultValue={contribution?.impact ?? "INSTITUTIONAL"}
              className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"
            >
              <option value="LOCAL">Locale</option>
              <option value="INSTITUTIONAL">Institutionnelle</option>
              <option value="REGIONAL">Régionale</option>
              <option value="NATIONAL">Nationale</option>
              <option value="GLOBAL">Globale</option>
            </select>
          </Field>
          <Field label="Tags séparés par des virgules" htmlFor="contribution-tags">
            <Input
              id="contribution-tags"
              name="tags"
              defaultValue={contribution?.tags.join(", ")}
            />
          </Field>
        </div>
      </section>

      <section className={step === 2 ? "space-y-5" : "hidden"}>
        <div className="grid gap-4 lg:grid-cols-2">
          <Field label="Sources, une par ligne" htmlFor="contribution-sources">
            <Textarea
              id="contribution-sources"
              name="sources"
              defaultValue={contribution?.sources.join("\n")}
              required
              className="min-h-32"
            />
          </Field>
          <Field label="Références, une par ligne" htmlFor="contribution-references">
            <Textarea
              id="contribution-references"
              name="references"
              defaultValue={contribution?.references.join("\n")}
              className="min-h-32"
            />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Libellé du lien" htmlFor="contribution-link-label">
            <Input
              id="contribution-link-label"
              name="linkLabel"
              defaultValue={contribution?.links[0]?.label}
            />
          </Field>
          <Field label="URL externe" htmlFor="contribution-link-url">
            <Input
              id="contribution-link-url"
              name="linkUrl"
              type="url"
              placeholder="https://…"
              defaultValue={contribution?.links[0]?.url}
            />
          </Field>
        </div>
        <Field label="Médias et documents" htmlFor="contribution-media">
          <Input
            id="contribution-media"
            type="file"
            multiple
            accept="image/*,audio/*,video/*,.pdf,.doc,.docx"
            onChange={onFiles}
          />
          {files.length ? (
            <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
              {files.map((file) => (
                <li key={file.id}>
                  {file.name} · {(file.size / 1024).toFixed(0)} Ko
                </li>
              ))}
            </ul>
          ) : null}
        </Field>
      </section>

      <section className={step === 3 ? "space-y-5" : "hidden"}>
        <div>
          <p className="text-sm font-semibold">Relations à l’univers HERITIA</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Sélectionnez uniquement les modules réellement concernés.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {relations.map((item) => (
            <label
              key={item.value}
              className="flex items-center gap-3 rounded-xl border p-3 text-sm"
            >
              <input
                type="checkbox"
                name="relations"
                value={item.value}
                defaultChecked={contribution?.relations.includes(item.value)}
                className="size-4 accent-primary"
              />
              {item.label}
            </label>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex items-start gap-3 rounded-xl border p-4">
            <input
              type="checkbox"
              name="quizEnabled"
              defaultChecked={contribution?.quizEnabled}
              className="mt-1 size-4 accent-primary"
            />
            <span>
              <span className="block text-sm font-semibold">Quiz associé</span>
              <span className="mt-1 block text-xs text-muted-foreground">
                Prépare la configuration questions, score et récompense.
              </span>
            </span>
          </label>
          <label className="flex items-start gap-3 rounded-xl border p-4">
            <input
              type="checkbox"
              name="expeditionEnabled"
              defaultChecked={contribution?.expeditionEnabled}
              className="mt-1 size-4 accent-primary"
            />
            <span>
              <span className="block text-sm font-semibold">Expédition associée</span>
              <span className="mt-1 block text-xs text-muted-foreground">
                Permet de relier ce contenu à un parcours.
              </span>
            </span>
          </label>
        </div>
      </section>

      <section className={step === 4 ? "space-y-5" : "hidden"}>
        <label className="flex items-start gap-3 rounded-xl border p-4">
          <input
            type="checkbox"
            name="permanent"
            defaultChecked={contribution?.permanent ?? true}
            className="mt-1 size-4 accent-primary"
          />
          <span>
            <span className="block text-sm font-semibold">Contenu permanent</span>
            <span className="mt-1 block text-xs text-muted-foreground">
              Désactivez pour définir une fenêtre de publication.
            </span>
          </span>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Publier à partir de" htmlFor="contribution-publish-at">
            <Input
              id="contribution-publish-at"
              name="publishAt"
              type="datetime-local"
              defaultValue={contribution?.publishAt}
            />
          </Field>
          <Field label="Expiration" htmlFor="contribution-expire-at">
            <Input
              id="contribution-expire-at"
              name="expireAt"
              type="datetime-local"
              defaultValue={contribution?.expireAt}
            />
          </Field>
        </div>
        <Field
          label="Notes internes (jamais publiques automatiquement)"
          htmlFor="contribution-notes"
        >
          <Textarea
            id="contribution-notes"
            name="internalNotes"
            defaultValue={contribution?.internalNotes}
          />
        </Field>
        <div className="rounded-xl border border-primary/20 bg-secondary p-4 text-sm">
          <p className="font-semibold text-secondary-foreground">
            Provenance verrouillée par le workspace
          </p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Source : {contribution?.provenance.sourceName ?? "espace actif"}. L’institution ou l’expert produit et soumet ; HERITIA valide et publie officiellement lorsque le circuit l’exige.
          </p>
        </div>
      </section>

      <section className={step === 5 ? "space-y-5" : "hidden"}>
        <div className="overflow-hidden rounded-2xl border bg-card">
          <div className="border-b bg-muted/40 p-4">
            <Badge variant="outline">Prévisualisation HERITIA Web</Badge>
          </div>
          <div className="space-y-4 p-6">
            <p className="text-xs font-semibold tracking-wide text-primary uppercase">
              {contribution?.category || "Catégorie du contenu"}
            </p>
            <h2 className="text-2xl font-semibold">
              {contribution?.title || "Le titre apparaîtra ici"}
            </h2>
            <p className="leading-7 text-muted-foreground">
              {contribution?.shortDescription || "La description courte donnera un aperçu du contenu avant sa publication."}
            </p>
            <div className="flex flex-wrap gap-2">
              <Badge variant="primary">
                Source : {contribution?.provenance.sourceName ?? "espace actif"}
              </Badge>
              <Badge variant="outline">
                Publication officielle : HERITIA après validation
              </Badge>
            </div>
          </div>
        </div>
      </section>

      <p className="rounded-xl bg-secondary p-3 text-xs text-secondary-foreground">
        Enregistré localement. La provenance ne peut pas être saisie librement et la publication officielle reste réservée à HERITIA après validation centrale.
      </p>
      <DialogFooter className="flex-row justify-between sm:justify-between">
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Annuler
          </Button>
          {step > 0 ? (
            <Button
              type="button"
              variant="ghost"
              onClick={() => setStep((value) => value - 1)}
            >
              Précédent
            </Button>
          ) : null}
        </div>
        <div className="flex gap-2">
          {step < steps.length - 1 ? (
            <Button
              type="button"
              onClick={() => setStep((value) => value + 1)}
            >
              Continuer
            </Button>
          ) : null}
          <Button type="submit">Enregistrer le brouillon</Button>
        </div>
      </DialogFooter>
    </form>
  );
}
