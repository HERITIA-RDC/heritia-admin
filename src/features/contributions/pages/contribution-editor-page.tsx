import { ArrowLeft, BookOpenText, CheckCircle2, FileText, Globe2, ImagePlus, Link2, Save } from "lucide-react";
import { type ChangeEvent, type FormEvent, useMemo, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { getWorkspaceHome } from "@/app/router/workspace-routing";
import { useAuth } from "@/features/authentication/use-auth";
import type { WorkflowActor } from "@/features/content-governance/types";
import type { ContentImpact, ContributionDraftInput, ContributionType, HeritiaRelationType, MediaItem, MediaType } from "@/features/contributions/types";
import { relationLabels } from "@/features/contributions/labels";
import { contributionService } from "@/services/contributions/contribution.service";
import { notifyError, notifySuccess } from "@/shared/components/feedback/notifications";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";

const types: readonly { value: ContributionType; label: string }[] = [
  { value: "ARTICLE", label: "Article" }, { value: "MUSEUM_OBJECT", label: "Objet de musée" }, { value: "RESEARCH", label: "Recherche" }, { value: "EDUCATIONAL_RESOURCE", label: "Ressource pédagogique" }, { value: "PARK_OBSERVATION", label: "Observation de parc" }, { value: "HERITAGE_RECORD", label: "Fiche patrimoniale" }, { value: "STORY", label: "Récit" }, { value: "ARCHIVE", label: "Archive" }, { value: "NATURAL_HERITAGE", label: "Patrimoine naturel" }, { value: "EXPEDITION", label: "Expédition" }, { value: "COMMUNITY_CONTRIBUTION", label: "Contribution communautaire" }, { value: "EVENT", label: "Événement" }, { value: "MULTIMEDIA_REPORT", label: "Reportage multimédia" },
];
const relations: readonly HeritiaRelationType[] = ["EXPLORER", "CHRONOLOGY", "MUSEUM", "PARK", "MAP", "EXPEDITION", "QUIZ", "COMMUNITY", "GUARDIAN", "PASSPORT", "BADGE"];
const defaultType: Partial<Record<string, ContributionType>> = { SCHOOL: "EDUCATIONAL_RESOURCE", UNIVERSITY: "RESEARCH", MUSEUM: "MUSEUM_OBJECT", NATIONAL_PARK: "PARK_OBSERVATION", COMMUNITY: "COMMUNITY_CONTRIBUTION" };

function lines(value: FormDataEntryValue | null) { return String(value ?? "").split("\n").map((item) => item.trim()).filter(Boolean); }
function tags(value: FormDataEntryValue | null) { return String(value ?? "").split(",").map((item) => item.trim()).filter(Boolean); }
function mediaType(file: File): MediaType { if (file.type.startsWith("image/")) return "IMAGE"; if (file.type.startsWith("video/")) return "VIDEO"; if (file.type.startsWith("audio/")) return "AUDIO"; return file.type === "application/pdf" ? "PDF" : "DOCUMENT"; }

export function ContributionEditorPage() {
  const { contributionId } = useParams();
  const { session, activeMembership } = useAuth();
  const navigate = useNavigate();
  const existing = useMemo(() => contributionId ? contributionService.get(contributionId) : null, [contributionId]);
  const [files, setFiles] = useState<readonly MediaItem[]>(existing?.media ?? []);
  if (!session || !activeMembership) return null;
  const currentSession = session;
  const membership = activeMembership;
  const basePath = getWorkspaceHome(membership.workspace);
  if (contributionId && !existing) return <Navigate to={`${basePath}/contributions`} replace />;
  const actor: WorkflowActor = { userId: currentSession.user.id, name: currentSession.user.name, workspaceId: membership.workspace.id, workspaceName: membership.workspace.name, workspaceType: membership.workspace.type, permissions: membership.permissions };

  function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    // Les fichiers restent locaux ; seules les métadonnées préparent le futur contrat API.
    setFiles(Array.from(event.target.files ?? []).map((file) => ({ id: `media-${crypto.randomUUID()}`, name: file.name, type: mediaType(file), mimeType: file.type || "application/octet-stream", size: file.size, status: "LOCAL_PREVIEW" })));
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const linkUrl = String(form.get("linkUrl") ?? "").trim();
    const input: ContributionDraftInput = {
      title: String(form.get("title") ?? "").trim(), subtitle: String(form.get("subtitle") ?? "").trim(), slug: String(form.get("slug") ?? "").trim(), shortDescription: String(form.get("shortDescription") ?? "").trim(), fullDescription: String(form.get("fullDescription") ?? "").trim(),
      type: String(form.get("type")) as ContributionType, category: String(form.get("category") ?? "").trim(), subcategory: String(form.get("subcategory") ?? "").trim(), location: String(form.get("location") ?? "").trim(), period: String(form.get("period") ?? "").trim(), contentDate: String(form.get("contentDate") ?? ""), language: String(form.get("language") ?? "fr"), impact: String(form.get("impact") ?? "INSTITUTIONAL") as ContentImpact,
      relations: form.getAll("relations").map(String) as HeritiaRelationType[], quizEnabled: form.get("quizEnabled") === "on", expeditionEnabled: form.get("expeditionEnabled") === "on", permanent: form.get("permanent") === "on", publishAt: String(form.get("publishAt") ?? "") || undefined, expireAt: String(form.get("expireAt") ?? "") || undefined,
      tags: tags(form.get("tags")), references: lines(form.get("references")), sources: lines(form.get("sources")), links: linkUrl ? [{ id: existing?.links[0]?.id ?? `link-${crypto.randomUUID()}`, label: String(form.get("linkLabel") ?? "Ressource externe").trim(), url: new URL(linkUrl).toString() }] : [], media: files, internalNotes: String(form.get("internalNotes") ?? "").trim(),
    };
    try {
      const saved = existing
        ? await contributionService.update(existing.id, input, actor)
        : await contributionService.create(input, { contributorId: currentSession.user.id, contributorName: currentSession.user.name, institution: membership.workspace.name, workspaceId: membership.workspace.id, workspaceName: membership.workspace.name, workspaceType: membership.workspace.type });
      notifySuccess(existing ? "Brouillon mis à jour" : "Brouillon créé", "La contribution reste privée jusqu’à sa soumission.");
      navigate(`${basePath}/contributions/${saved.id}`);
    } catch (error) {
      notifyError(
        "Le brouillon n'a pas été enregistré",
        error instanceof Error ? error.message : undefined,
      );
    }
  }

  const sectionLinks = [{ id: "identity", label: "Identité", icon: FileText }, { id: "content", label: "Contenu", icon: BookOpenText }, { id: "sources", label: "Sources et médias", icon: ImagePlus }, { id: "connections", label: "Connexions HERITIA", icon: Link2 }, { id: "publishing", label: "Publication", icon: Globe2 }];
  return <form onSubmit={save} className="space-y-6 pb-24">
    <div className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0"><Link to={`${basePath}/contributions`} className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Contributions</Link><p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">Éditeur pleine page</p><h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{existing ? "Modifier la contribution" : "Créer une contribution"}</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Constituez la fiche complète, préservez sa provenance et soumettez-la à la validation centrale lorsqu’elle est prête.</p></div>
      <div className="flex shrink-0 flex-wrap gap-2"><Button type="button" variant="outline" onClick={() => navigate(-1)}>Annuler</Button><Button type="submit"><Save /> Enregistrer le brouillon</Button></div>
    </div>
    <div className="grid min-w-0 gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="min-w-0 lg:sticky lg:top-20 lg:self-start"><div className="rounded-xl border bg-card p-3"><p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Sections</p><nav className="flex gap-2 overflow-x-auto lg:flex-col">{sectionLinks.map(({ id, label, icon: Icon }) => <a key={id} href={`#${id}`} className="inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted"><Icon className="size-4 text-primary" />{label}</a>)}</nav></div><div className="mt-3 rounded-xl border bg-muted/30 p-4 text-sm"><p className="font-semibold">Provenance verrouillée</p><p className="mt-1 leading-5 text-muted-foreground">{existing?.provenance.sourceName ?? activeMembership.workspace.name} reste la source responsable pendant l’examen et la publication.</p></div></aside>
      <div className="min-w-0 space-y-5">
        <EditorSection id="identity" title="Identité et classification" description="Définissez la manière dont ce contenu sera identifié et découvert."><div className="grid gap-4 sm:grid-cols-2"><Field label="Titre" id="contribution-title"><Input id="contribution-title" name="title" defaultValue={existing?.title} required /></Field><Field label="Sous-titre" id="contribution-subtitle"><Input id="contribution-subtitle" name="subtitle" defaultValue={existing?.subtitle} /></Field><Field label="Identifiant d’URL" id="contribution-slug"><Input id="contribution-slug" name="slug" defaultValue={existing?.slug} placeholder="Généré depuis le titre si vide" /></Field><Field label="Type de contenu" id="contribution-type"><NativeSelect id="contribution-type" name="type" defaultValue={existing?.type ?? defaultType[activeMembership.workspace.type] ?? "ARTICLE"}>{types.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</NativeSelect></Field><Field label="Catégorie" id="contribution-category"><Input id="contribution-category" name="category" defaultValue={existing?.category} required /></Field><Field label="Sous-catégorie" id="contribution-subcategory"><Input id="contribution-subcategory" name="subcategory" defaultValue={existing?.subcategory} /></Field><Field label="Lieu" id="contribution-location"><Input id="contribution-location" name="location" defaultValue={existing?.location} /></Field><Field label="Période historique" id="contribution-period"><Input id="contribution-period" name="period" defaultValue={existing?.period} /></Field><Field label="Date du contenu" id="contribution-date"><Input id="contribution-date" name="contentDate" type="date" defaultValue={existing?.contentDate} /></Field><Field label="Langue" id="contribution-language"><NativeSelect id="contribution-language" name="language" defaultValue={existing?.language ?? "fr"}><option value="fr">Français</option><option value="en">Anglais</option><option value="sw">Swahili</option><option value="ln">Lingala</option></NativeSelect></Field></div></EditorSection>
        <EditorSection id="content" title="Contenu éditorial" description="Rédigez un résumé concis puis la fiche culturelle complète."><Field label="Description courte" id="short-description"><Textarea id="short-description" name="shortDescription" defaultValue={existing?.shortDescription} className="min-h-24" maxLength={320} required /></Field><Field label="Description complète" id="full-description"><Textarea id="full-description" name="fullDescription" defaultValue={existing?.fullDescription} className="min-h-56" required /></Field><Field label="Mots-clés de recherche, séparés par des virgules" id="tags"><Input id="tags" name="tags" defaultValue={existing?.tags.join(", ")} /></Field></EditorSection>
        <EditorSection id="sources" title="Sources, références et médias" description="Documentez les preuves et joignez les ressources qui étayent cette contribution."><div className="grid gap-4 sm:grid-cols-2"><Field label="Sources, une par ligne" id="sources-list"><Textarea id="sources-list" name="sources" defaultValue={existing?.sources.join("\n")} className="min-h-32" /></Field><Field label="Références, une par ligne" id="references"><Textarea id="references" name="references" defaultValue={existing?.references.join("\n")} className="min-h-32" /></Field><Field label="Libellé du lien" id="link-label"><Input id="link-label" name="linkLabel" defaultValue={existing?.links[0]?.label} /></Field><Field label="Adresse externe" id="link-url"><Input id="link-url" name="linkUrl" type="url" defaultValue={existing?.links[0]?.url} /></Field></div><Field label="Fichiers médias" id="media-files"><Input id="media-files" type="file" multiple onChange={handleFiles} /></Field>{files.length ? <div className="flex flex-wrap gap-2">{files.map((file) => <Badge key={file.id} variant="neutral">{file.name}</Badge>)}</div> : <p className="text-sm text-muted-foreground">Aucun média sélectionné.</p>}</EditorSection>
        <EditorSection id="connections" title="Connexions à l’écosystème HERITIA" description="Choisissez les parcours de découverte et d’apprentissage que cette fiche peut alimenter."><div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">{relations.map((relation) => <label key={relation} className="flex items-center gap-3 rounded-lg border p-3 text-sm"><input type="checkbox" name="relations" value={relation} defaultChecked={existing?.relations.includes(relation)} className="size-4 accent-primary" />{relationLabels[relation]}</label>)}</div><div className="grid gap-2 sm:grid-cols-3"><Check name="quizEnabled" label="Autoriser l’usage dans les quiz" checked={existing?.quizEnabled} /><Check name="expeditionEnabled" label="Autoriser l’usage dans les expéditions" checked={existing?.expeditionEnabled} /><Check name="permanent" label="Fiche permanente" checked={existing?.permanent ?? true} /></div></EditorSection>
        <EditorSection id="publishing" title="Paramètres de publication" description="Préparez le calendrier et les notes internes. HERITIA reste l’éditeur officiel lorsque la validation est requise."><div className="grid gap-4 sm:grid-cols-3"><Field label="Portée" id="impact"><NativeSelect id="impact" name="impact" defaultValue={existing?.impact ?? "INSTITUTIONAL"}><option value="LOCAL">Locale</option><option value="INSTITUTIONAL">Institutionnelle</option><option value="REGIONAL">Régionale</option><option value="NATIONAL">Nationale</option><option value="GLOBAL">Mondiale</option></NativeSelect></Field><Field label="Publier après" id="publish-at"><Input id="publish-at" name="publishAt" type="datetime-local" defaultValue={existing?.publishAt?.slice(0, 16)} /></Field><Field label="Retirer après" id="expire-at"><Input id="expire-at" name="expireAt" type="datetime-local" defaultValue={existing?.expireAt?.slice(0, 16)} /></Field></div><Field label="Notes internes" id="internal-notes"><Textarea id="internal-notes" name="internalNotes" defaultValue={existing?.internalNotes} className="min-h-28" /></Field><div className="flex gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" /><div><p className="font-semibold">Prête pour un circuit maîtrisé</p><p className="mt-1 text-sm leading-6 text-muted-foreground">L’enregistrement crée un brouillon privé. La soumission reste une action distincte depuis la page de détail.</p></div></div></EditorSection>
      </div>
    </div>
    <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 px-4 py-3 backdrop-blur lg:pl-72"><div className="mx-auto flex max-w-6xl justify-end gap-2"><Button type="button" variant="ghost" onClick={() => navigate(-1)}>Annuler</Button><Button type="submit"><Save /> Enregistrer le brouillon</Button></div></div>
  </form>;
}

function EditorSection({ id, title, description, children }: { id: string; title: string; description: string; children: React.ReactNode }) { return <section id={id} className="scroll-mt-24 rounded-2xl border bg-card"><div className="border-b px-5 py-4"><h2 className="text-lg font-semibold">{title}</h2><p className="mt-1 text-sm text-muted-foreground">{description}</p></div><div className="space-y-4 p-5">{children}</div></section>; }
function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) { return <div className="space-y-2"><Label htmlFor={id}>{label}</Label>{children}</div>; }
function NativeSelect({ children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) { return <select {...props} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20">{children}</select>; }
function Check({ name, label, checked }: { name: string; label: string; checked?: boolean }) { return <label className="flex items-center gap-3 rounded-lg border p-3 text-sm"><input type="checkbox" name={name} defaultChecked={checked} className="size-4 accent-primary" />{label}</label>; }

