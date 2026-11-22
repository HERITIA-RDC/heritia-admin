import { Archive, BookOpen, CalendarDays, CheckCircle2, Clock3, FileText, History, ImagePlus, Link2, MapPin, Pencil, Plus, RadioTower, RotateCcw, Send, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useAuth } from "@/features/authentication/use-auth";
import { TreasureEmptyState } from "@/features/weekly-treasures/components/treasure-empty-state";
import { apiRequest } from "@/services/api/api-client";
import { requestAdminConfirmation } from "@/services/api/admin-confirmation";
import { uploadExpeditionMedia } from "@/services/expeditions/expedition-media.service";
import { weeklyTreasureService, type WeeklyTreasure, type WeeklyTreasureDraft, type WeeklyTreasureResource, type WeeklyTreasureResourceKind } from "@/services/weekly-treasures/weekly-treasure.service";
import { notifyError, notifySuccess } from "@/shared/components/feedback/notifications";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";

interface PublishedArticle { id: string; title: string; slug: string; type: string }
interface EditableTreasureResource extends WeeklyTreasureResource { file?: File }

const emptyDraft: WeeklyTreasureDraft = {
  title: "", description: "", story: "", imageUrl: "", sourceDate: "", sourcePlace: "", sourceReference: "", linkedArticleSlug: null, linkedResources: [],
};

function currentWeekStart(): string {
  const now = new Date();
  const offset = (now.getUTCDay() + 6) % 7;
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - offset)).toISOString().slice(0, 10);
}

const republishDateFormatter = new Intl.DateTimeFormat("fr-CD", {
  dateStyle: "long",
  timeStyle: "short",
});

const sourceDateFormatter = new Intl.DateTimeFormat("fr-CD", {
  dateStyle: "long",
  timeZone: "UTC",
});

function formatSourceDate(value: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? value : sourceDateFormatter.format(date);
}

function articleSlug(resource: WeeklyTreasureResource | undefined): string | null {
  if (!resource || resource.kind !== "ARTICLE") return null;
  const match = resource.url.match(/^\/articles\/lire\/([^/?#]+)$/);
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

function republishAvailability(item: WeeklyTreasure, hasActiveTreasure: boolean): { allowed: boolean; reason?: string } {
  if (hasActiveTreasure) {
    return { allowed: false, reason: "Archivez d’abord votre trésor actif de la semaine." };
  }
  const availableAt = new Date(item.republishAvailableAt || new Date(item.createdAt).getTime() + 7 * 24 * 60 * 60 * 1_000);
  if (Date.now() < availableAt.getTime()) {
    return { allowed: false, reason: `Republication disponible le ${republishDateFormatter.format(availableAt)}.` };
  }
  return { allowed: true };
}

function message(error: unknown): string {
  return error instanceof Error ? error.message : "Réessayez dans un instant.";
}

export function WeeklyTreasuresPage() {
  const { session, activeMembership } = useAuth();
  const [items, setItems] = useState<WeeklyTreasure[]>([]);
  const [articles, setArticles] = useState<PublishedArticle[]>([]);
  const [draft, setDraft] = useState<WeeklyTreasureDraft>(emptyDraft);
  const [resources, setResources] = useState<EditableTreasureResource[]>([]);
  const [resourceKind, setResourceKind] = useState<WeeklyTreasureResourceKind>("ARTICLE");
  const [resourceTitle, setResourceTitle] = useState("");
  const [resourceUrl, setResourceUrl] = useState("");
  const [selectedArticleSlug, setSelectedArticleSlug] = useState("");
  const [editing, setEditing] = useState<WeeklyTreasure | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const previewUrl = useRef<string | null>(null);
  const workspaceId = activeMembership?.workspace.id;
  const platform = activeMembership?.workspace.type === "HERITIA";
  const canCreate = activeMembership?.permissions.includes("articles.create") ?? false;
  const canDelete = activeMembership?.permissions.includes("articles.delete") ?? false;
  const weekStart = currentWeekStart();
  const myTreasure = items.find((item) => item.authorId === session?.user.id && item.weekStart === weekStart && item.status !== "ARCHIVED");
  const visibleItems = platform ? items : items.filter((item) => item.workspaceId === workspaceId || item.id === myTreasure?.id);
  const currentItems = visibleItems.filter((item) => item.status !== "ARCHIVED");
  const archivedItems = visibleItems.filter((item) => item.status === "ARCHIVED");
  const publishedThisWeek = visibleItems.filter((item) => item.status === "PUBLISHED" && item.weekStart === weekStart).length;

  useEffect(() => {
    let active = true;
    void Promise.allSettled([
      weeklyTreasureService.list(),
      apiRequest<{ items: PublishedArticle[] }>("/content/contributions?pageSize=100"),
    ]).then(([treasures, contributions]) => {
      if (!active) return;
      if (treasures.status === "fulfilled") setItems(treasures.value);
      else notifyError("Impossible de charger les trésors", message(treasures.reason));
      if (contributions.status === "fulfilled") setArticles(contributions.value.items.filter((item) => ["ARTICLE", "STORY", "RESEARCH", "EDUCATIONAL_RESOURCE"].includes(item.type)));
      setLoading(false);
    });
    return () => { active = false; };
  }, [platform, workspaceId]);

  useEffect(() => () => { if (previewUrl.current) URL.revokeObjectURL(previewUrl.current); }, []);

  if (!session || !activeMembership) return null;
  const webBase = String(import.meta.env.VITE_HERITIA_WEB_URL ?? "http://localhost:5174");

  function setField<K extends keyof WeeklyTreasureDraft>(key: K, value: WeeklyTreasureDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function chooseImage(file: File | null) {
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    previewUrl.current = file ? URL.createObjectURL(file) : null;
    setImageFile(file);
    setPreview(previewUrl.current ?? draft.imageUrl);
  }

  function resetResourceComposer() {
    setResourceKind("ARTICLE");
    setResourceTitle("");
    setResourceUrl("");
    setSelectedArticleSlug("");
  }

  function addResource() {
    if (resources.length >= 20) {
      notifyError("Limite atteinte", "Un trésor peut contenir jusqu’à 20 ressources liées.");
      return;
    }
    if (resourceKind === "ARTICLE") {
      const article = articles.find((item) => item.slug === selectedArticleSlug);
      if (!article) {
        notifyError("Article manquant", "Choisissez un article publié dans la liste.");
        return;
      }
      const url = `/articles/lire/${encodeURIComponent(article.slug)}`;
      if (resources.some((item) => item.url === url)) {
        notifyError("Article déjà ajouté", "Cet article fait déjà partie des ressources liées.");
        return;
      }
      setResources((current) => [...current, { id: crypto.randomUUID(), kind: "ARTICLE", title: article.title, url }]);
      setSelectedArticleSlug("");
      return;
    }
    if (resourceKind === "LINK") {
      try {
        const parsed = new URL(resourceUrl);
        if (!["http:", "https:"].includes(parsed.protocol)) throw new Error();
        if (resourceTitle.trim().length < 2) {
          notifyError("Titre manquant", "Donnez un titre clair à ce lien.");
          return;
        }
        setResources((current) => [...current, { id: crypto.randomUUID(), kind: "LINK", title: resourceTitle.trim(), url: parsed.toString() }]);
        setResourceTitle("");
        setResourceUrl("");
      } catch {
        notifyError("Lien invalide", "Utilisez une adresse HTTP ou HTTPS complète.");
      }
    }
  }

  function addDocuments(files: FileList | null) {
    const selected = [...(files ?? [])];
    if (!selected.length) return;
    if (selected.some((file) => file.type !== "application/pdf")) {
      notifyError("Document non accepté", "Choisissez uniquement des documents PDF.");
      return;
    }
    if (resources.length + selected.length > 20) {
      notifyError("Limite atteinte", "Un trésor peut contenir jusqu’à 20 ressources liées.");
      return;
    }
    setResources((current) => [...current, ...selected.map((file) => ({
      id: crypto.randomUUID(),
      kind: "DOCUMENT" as const,
      title: file.name.replace(/\.pdf$/i, ""),
      url: "",
      file,
    }))]);
  }

  function startEditing(item: WeeklyTreasure) {
    setEditing(item);
    setDraft({ title: item.title, description: item.description, story: item.story, imageUrl: item.imageUrl, sourceDate: item.sourceDate, sourcePlace: item.sourcePlace, sourceReference: item.sourceReference, linkedArticleSlug: item.linkedArticleSlug, linkedResources: item.linkedResources ?? [] });
    setResources(item.linkedResources?.length ? item.linkedResources : item.linkedArticleSlug ? [{ id: `legacy-${item.id}`, kind: "ARTICLE", title: "Article lié", url: `/articles/lire/${encodeURIComponent(item.linkedArticleSlug)}` }] : []);
    resetResourceComposer();
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    previewUrl.current = null;
    setImageFile(null);
    setPreview(item.imageUrl);
    document.getElementById("treasure-editor")?.scrollIntoView({ behavior: "smooth" });
  }

  function clearEditor() {
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    previewUrl.current = null;
    setEditing(null);
    setDraft(emptyDraft);
    setResources([]);
    resetResourceComposer();
    setImageFile(null);
    setPreview("");
  }

  function openCreator() {
    clearEditor();
    requestAnimationFrame(() => document.getElementById("treasure-editor")?.scrollIntoView({ behavior: "smooth" }));
  }

  async function refresh() { setItems(await weeklyTreasureService.list()); }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || (!editing && myTreasure)) return;
    if (!imageFile && !draft.imageUrl) {
      notifyError("Image manquante", "Ajoutez une image avant d’enregistrer ce trésor.");
      return;
    }
    const confirmed = await requestAdminConfirmation({
      title: editing ? "Enregistrer les modifications du trésor ?" : "Créer le trésor de cette semaine ?",
      description: "Le contenu reste privé tant qu’il n’est pas publié. La date, le lieu et la référence doivent correspondre à la source.",
      confirmLabel: editing ? "Enregistrer" : "Créer le brouillon",
    });
    if (!confirmed) return;
    setBusy(true);
    try {
      const imageUrl = imageFile ? await uploadExpeditionMedia(imageFile) : draft.imageUrl;
      const linkedResources: WeeklyTreasureResource[] = [];
      for (const { file, ...resource } of resources) {
        linkedResources.push({ ...resource, url: file ? await uploadExpeditionMedia(file) : resource.url });
      }
      const data = {
        ...draft,
        imageUrl,
        linkedResources,
        linkedArticleSlug: articleSlug(linkedResources.find((resource) => resource.kind === "ARTICLE")),
      };
      if (editing) await weeklyTreasureService.update(editing, data);
      else await weeklyTreasureService.create(data);
      await refresh();
      clearEditor();
      notifySuccess("Trésor enregistré", "Il est encore privé. Publiez-le quand les sources ont été vérifiées.");
    } catch (error) {
      notifyError("Enregistrement impossible", message(error));
    } finally { setBusy(false); }
  }

  async function transition(item: WeeklyTreasure, action: "publish" | "archive") {
    const confirmed = await requestAdminConfirmation({
      title: action === "publish" ? "Publier ce trésor sur HERITIA Web ?" : "Archiver ce trésor ?",
      description: action === "publish" ? "Cette publication sera visible dans le Trésor de la semaine et dans Articles. Vérifiez l’image, le récit et sa référence." : "Le trésor ne sera plus visible dans HERITIA Web. Il restera disponible dans la liste des archives.",
      confirmLabel: action === "publish" ? "Publier" : "Archiver",
      variant: action === "archive" ? "destructive" : "default",
    });
    if (!confirmed) return;
    setBusy(true);
    try {
      if (action === "publish") await weeklyTreasureService.publish(item);
      else await weeklyTreasureService.archive(item);
      await refresh();
      notifySuccess(action === "publish" ? "Trésor publié" : "Trésor archivé", action === "publish" ? "Il est maintenant disponible sur HERITIA Web." : undefined);
    } catch (error) {
      notifyError("Action impossible", message(error));
    } finally { setBusy(false); }
  }

  async function republish(item: WeeklyTreasure) {
    const confirmed = await requestAdminConfirmation({
      title: "Republier ce trésor pour la semaine en cours ?",
      description: "Une nouvelle publication sera créée à partir de cette archive. Elle occupera votre place de Trésor de la semaine actuelle et sera immédiatement visible sur HERITIA Web.",
      confirmLabel: "Republier",
    });
    if (!confirmed) return;
    setBusy(true);
    try {
      await weeklyTreasureService.republish(item);
      await refresh();
      notifySuccess("Trésor republié", "Il est de nouveau visible sur HERITIA Web pour cette semaine.");
    } catch (error) {
      notifyError("Republication impossible", message(error));
    } finally { setBusy(false); }
  }

  async function moveToTrash(item: WeeklyTreasure) {
    const confirmed = await requestAdminConfirmation({
      title: "Déplacer ce trésor archivé vers la corbeille ?",
      description: "Il disparaîtra des archives, mais restera restaurable depuis la corbeille jusqu’à sa suppression définitive.",
      confirmLabel: "Déplacer vers la corbeille",
      variant: "destructive",
    });
    if (!confirmed) return;
    setBusy(true);
    try {
      await weeklyTreasureService.moveToTrash(item);
      await refresh();
      notifySuccess("Trésor placé dans la corbeille");
    } catch (error) {
      notifyError("Suppression impossible", message(error));
    } finally { setBusy(false); }
  }

  return <div className="space-y-7">
    <PageHeader eyebrow="Mémoire éditoriale" title="Trésors de la semaine" description="Un trésor actif par administrateur. Archivez la publication actuelle pour en préparer une nouvelle, même pendant la même semaine." actions={canCreate && !myTreasure ? <Button type="button" onClick={openCreator}><Plus />Préparer mon trésor</Button> : undefined} />

    <div className="grid gap-4 lg:grid-cols-3">
      <SummaryCard label="Semaine en cours" value={`Depuis le ${formatSourceDate(weekStart)}`} icon={CalendarDays} />
      <SummaryCard label="Trésors publiés cette semaine" value={String(publishedThisWeek)} icon={RadioTower} accent />
      <SummaryCard label="Votre contribution" value={myTreasure ? myTreasure.status === "PUBLISHED" ? "Publiée" : myTreasure.status === "DRAFT" ? "Brouillon à finaliser" : "Archivée" : "À préparer"} icon={Clock3} />
    </div>

    {canCreate && (!myTreasure || (myTreasure.status === "DRAFT" && editing?.id === myTreasure.id)) ? <Card id="treasure-editor" className="scroll-mt-24"><CardContent className="p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">Atelier de publication</p><h2 className="mt-1 text-xl font-semibold">{editing ? "Modifier votre brouillon" : "Créer votre trésor"}</h2><p className="mt-1 text-sm text-muted-foreground">Un fait, une image, une source : une lecture courte et vérifiable.</p></div>{editing ? <Button type="button" variant="outline" onClick={clearEditor}>Annuler la modification</Button> : null}</div>
      <form onSubmit={(event) => void save(event)} className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_290px]">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Titre" id="treasure-title" className="sm:col-span-2"><Input id="treasure-title" required minLength={3} maxLength={160} value={draft.title} onChange={(event) => setField("title", event.target.value)} placeholder="Une histoire à découvrir" /></Field>
          <Field label="Description courte" id="treasure-description" className="sm:col-span-2"><Textarea id="treasure-description" required minLength={20} maxLength={320} value={draft.description} onChange={(event) => setField("description", event.target.value)} className="min-h-20" placeholder="Ce que le public apprendra en quelques lignes" /></Field>
          <Field label="Petit récit ou connaissance" id="treasure-story" className="sm:col-span-2"><Textarea id="treasure-story" required minLength={30} maxLength={3000} value={draft.story} onChange={(event) => setField("story", event.target.value)} className="min-h-32" placeholder="Racontez le fait historique sans dépasser la source" /></Field>
          <Field label="Date de la source" id="treasure-date"><div className="relative"><Input id="treasure-date" type="date" required value={draft.sourceDate} onChange={(event) => setField("sourceDate", event.target.value)} className="pr-11 [color-scheme:light] dark:[color-scheme:dark]" /><CalendarDays className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" /></div><p className="text-xs text-muted-foreground">Ouvrez le calendrier pour choisir la date exacte de la source.</p></Field>
          <Field label="Lieu de la source" id="treasure-place"><Input id="treasure-place" required minLength={2} maxLength={160} value={draft.sourcePlace} onChange={(event) => setField("sourcePlace", event.target.value)} placeholder="Ex. Léopoldville (Kinshasa)" /></Field>
          <Field label="Référence vérifiable" id="treasure-reference" className="sm:col-span-2"><Input id="treasure-reference" required minLength={5} maxLength={500} value={draft.sourceReference} onChange={(event) => setField("sourceReference", event.target.value)} placeholder="Titre du livre, archive, témoignage ou URL de la source" /></Field>
          <div className="space-y-4 rounded-2xl border bg-muted/20 p-4 sm:col-span-2" aria-labelledby="treasure-resources-title">
            <div><div className="flex items-center gap-2"><Link2 className="size-4 text-primary" aria-hidden="true" /><h3 id="treasure-resources-title" className="text-sm font-semibold">Ressources liées</h3></div><p className="mt-1 text-xs leading-5 text-muted-foreground">Ajoutez des articles HERITIA, des liens externes ou des documents PDF. Ils pourront être ouverts depuis la page de lecture publique.</p></div>
            <div className="grid gap-3 sm:grid-cols-[180px_minmax(0,1fr)_auto] sm:items-end">
              <Field label="Type de ressource" id="treasure-resource-kind"><select id="treasure-resource-kind" value={resourceKind} onChange={(event) => { setResourceKind(event.target.value as WeeklyTreasureResourceKind); setResourceTitle(""); setResourceUrl(""); setSelectedArticleSlug(""); }} className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"><option value="ARTICLE">Article HERITIA</option><option value="LINK">Lien externe</option><option value="DOCUMENT">Document PDF</option></select></Field>
              {resourceKind === "ARTICLE" ? <Field label="Article publié" id="treasure-resource-article"><select id="treasure-resource-article" value={selectedArticleSlug} onChange={(event) => setSelectedArticleSlug(event.target.value)} className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"><option value="">Choisir un article…</option>{articles.map((article) => <option key={article.id} value={article.slug}>{article.title}</option>)}</select></Field> : null}
              {resourceKind === "LINK" ? <div className="grid gap-3 sm:grid-cols-2"><Field label="Titre du lien" id="treasure-resource-title"><Input id="treasure-resource-title" value={resourceTitle} onChange={(event) => setResourceTitle(event.target.value)} placeholder="Nom de la ressource" /></Field><Field label="Adresse" id="treasure-resource-url"><Input id="treasure-resource-url" type="url" value={resourceUrl} onChange={(event) => setResourceUrl(event.target.value)} placeholder="https://…" /></Field></div> : null}
              {resourceKind === "DOCUMENT" ? <Field label="Documents PDF" id="treasure-resource-files"><Input id="treasure-resource-files" type="file" accept="application/pdf,.pdf" multiple onChange={(event) => { addDocuments(event.target.files); event.target.value = ""; }} /><p className="text-xs text-muted-foreground">15 Mo maximum par document.</p></Field> : null}
              {resourceKind !== "DOCUMENT" ? <Button type="button" variant="outline" onClick={addResource}><Plus />Ajouter</Button> : <span className="hidden sm:block" aria-hidden="true" />}
            </div>
            {resources.length ? <ul className="grid gap-2 sm:grid-cols-2">{resources.map((resource) => <li key={resource.id} className="flex min-w-0 items-center gap-3 rounded-xl border bg-card px-3 py-2.5"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary">{resource.kind === "DOCUMENT" ? <FileText className="size-4" /> : resource.kind === "ARTICLE" ? <BookOpen className="size-4" /> : <Link2 className="size-4" />}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{resource.title}</p><p className="truncate text-xs text-muted-foreground">{resource.file ? "Sera envoyé à l’enregistrement" : resource.kind === "ARTICLE" ? "Article HERITIA" : resource.kind === "DOCUMENT" ? "Document disponible" : resource.url}</p></div><Button type="button" size="icon" variant="ghost" aria-label={`Retirer ${resource.title}`} onClick={() => setResources((current) => current.filter((item) => item.id !== resource.id))}><X /></Button></li>)}</ul> : <p className="rounded-lg border border-dashed px-3 py-4 text-center text-xs text-muted-foreground">Aucune ressource liée pour le moment.</p>}
          </div>
        </div>
        <div className="space-y-4"><Field label="Image du trésor" id="treasure-image"><Input id="treasure-image" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => { chooseImage(event.target.files?.[0] ?? null); event.target.value = ""; }} /><p className="text-xs text-muted-foreground">JPG, PNG ou WebP · 5 Mo maximum.</p></Field><div className="relative aspect-[4/3] overflow-hidden rounded-xl border bg-muted">{preview ? <img src={preview} alt="Aperçu du trésor" className="size-full object-cover" /> : <div className="grid size-full place-items-center text-muted-foreground"><ImagePlus className="size-10" aria-hidden="true" /></div>}</div><p className="rounded-lg bg-secondary/70 p-3 text-xs leading-5 text-secondary-foreground">Un seul trésor peut être actif à la fois. Après archivage, vous pouvez immédiatement préparer un nouveau trésor. Une archive attend sept jours après sa création avant de pouvoir être republiée.</p><Button type="submit" disabled={busy} className="w-full">{busy ? "Enregistrement…" : editing ? "Enregistrer le brouillon" : "Créer le brouillon"}</Button></div>
      </form>
    </CardContent></Card> : myTreasure ? <p className="rounded-xl border bg-secondary/50 p-4 text-sm">{myTreasure.status === "DRAFT" ? "Votre brouillon est prêt à être modifié ou publié depuis sa carte ci-dessous." : "Votre trésor est publié. Archivez-le si vous souhaitez préparer un autre trésor pendant cette semaine."}</p> : null}

    <section className="space-y-4"><div className="flex items-center justify-between gap-4"><div><h2 className="text-xl font-semibold">Publications et brouillons</h2><p className="text-sm text-muted-foreground">{platform ? "Tous les espaces administratifs" : activeMembership.workspace.name}</p></div><span className="text-sm text-muted-foreground">{currentItems.length} trésor(s)</span></div>
      {loading ? <p className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">Chargement des trésors…</p> : currentItems.length ? <div className="grid gap-4 lg:grid-cols-2">{currentItems.map((item) => <TreasureCard key={item.id} item={item} webBase={webBase} mine={item.authorId === session.user.id} busy={busy} onEdit={startEditing} onPublish={(target) => void transition(target, "publish")} onArchive={(target) => void transition(target, "archive")} />)}</div> : <TreasureEmptyState canCreate={canCreate && !myTreasure} onCreate={openCreator} />}
    </section>

    <section className="space-y-4"><div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl border bg-gradient-to-r from-muted/70 to-card px-5 py-4"><div className="flex items-start gap-3"><span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary"><History className="size-5" /></span><div><h2 className="text-xl font-semibold">Archives des trésors</h2><p className="text-sm text-muted-foreground">Une archive peut être republiée sept jours après sa création, si aucun autre trésor n’est actif.</p></div></div><Badge variant="outline">{archivedItems.length} archive(s)</Badge></div>
      {archivedItems.length ? <div className="grid gap-4 lg:grid-cols-2">{archivedItems.map((item) => {
        const availability = republishAvailability(item, Boolean(myTreasure));
        return <TreasureCard key={item.id} item={item} webBase={webBase} mine={item.authorId === session.user.id} busy={busy} archived canDelete={canDelete} canRepublish={item.authorId === session.user.id && availability.allowed} republishReason={availability.reason} onRepublish={(target) => void republish(target)} onTrash={(target) => void moveToTrash(target)} />;
      })}</div> : <Card><CardContent className="flex items-center gap-4 p-6"><span className="grid size-12 place-items-center rounded-xl bg-muted text-muted-foreground"><Archive className="size-5" /></span><div><h3 className="font-semibold">Aucun trésor archivé</h3><p className="mt-1 text-sm text-muted-foreground">Les trésors archivés resteront disponibles ici pour une republication future.</p></div></CardContent></Card>}
    </section>
  </div>;
}

function SummaryCard({ label, value, icon: Icon, accent = false }: { label: string; value: string; icon: typeof CalendarDays; accent?: boolean }) {
  return <Card><CardContent className="flex items-start gap-3 p-5"><span className={`grid size-10 place-items-center rounded-xl ${accent ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20" : "bg-secondary text-primary"}`}><Icon className="size-5" /></span><div><p className="text-sm text-muted-foreground">{label}</p><p className="mt-1 text-xl font-semibold">{value}</p></div></CardContent></Card>;
}

function TreasureCard({ item, webBase, mine, busy, archived = false, canRepublish = false, republishReason, canDelete = false, onEdit, onPublish, onArchive, onRepublish, onTrash }: { item: WeeklyTreasure; webBase: string; mine: boolean; busy: boolean; archived?: boolean; canRepublish?: boolean; republishReason?: string; canDelete?: boolean; onEdit?: (item: WeeklyTreasure) => void; onPublish?: (item: WeeklyTreasure) => void; onArchive?: (item: WeeklyTreasure) => void; onRepublish?: (item: WeeklyTreasure) => void; onTrash?: (item: WeeklyTreasure) => void }) {
  return <Card className="overflow-hidden"><div className="aspect-[16/7] overflow-hidden bg-muted"><img src={item.imageUrl} alt={`Illustration de ${item.title}`} className={`size-full object-cover ${archived ? "saturate-[.65]" : ""}`} /></div><CardContent className="space-y-3 p-5"><div className="flex flex-wrap items-center justify-between gap-2"><Badge variant={item.status === "PUBLISHED" ? "success" : item.status === "ARCHIVED" ? "outline" : "neutral"}>{item.status === "PUBLISHED" ? "Publié" : item.status === "DRAFT" ? "Brouillon" : "Archivé"}</Badge><span className="text-xs text-muted-foreground">Semaine du {formatSourceDate(item.weekStart)}</span></div><h3 className="text-lg font-semibold">{item.title}</h3><p className="line-clamp-2 text-sm leading-6 text-muted-foreground">{item.description}</p><div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground"><span className="inline-flex items-center gap-1"><CalendarDays className="size-3.5" />{formatSourceDate(item.sourceDate)}</span><span className="inline-flex items-center gap-1"><MapPin className="size-3.5" />{item.sourcePlace}</span>{item.linkedResources.length ? <span className="inline-flex items-center gap-1"><Link2 className="size-3.5" />{item.linkedResources.length} ressource(s)</span> : null}</div><p className="text-xs text-muted-foreground">{item.authorName} · {item.workspaceName}</p>{archived && mine && republishReason ? <p className="flex items-start gap-2 rounded-lg bg-muted/70 px-3 py-2 text-xs leading-5 text-muted-foreground"><Clock3 className="mt-0.5 size-3.5 shrink-0" />{republishReason}</p> : null}<div className="flex flex-wrap gap-2 border-t pt-3">{item.status === "PUBLISHED" ? <a href={`${webBase}/articles/lire/${encodeURIComponent(item.slug)}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-8 items-center gap-2 rounded-lg border px-3 text-xs font-semibold hover:bg-muted"><BookOpen className="size-4" />Voir dans HERITIA Web</a> : null}{mine && item.status === "DRAFT" ? <><Button type="button" size="sm" variant="outline" onClick={() => onEdit?.(item)}><Pencil />Modifier</Button><Button type="button" size="sm" disabled={busy} onClick={() => onPublish?.(item)}><Send />Publier</Button></> : null}{mine && !archived && item.status !== "ARCHIVED" ? <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={() => onArchive?.(item)}><Archive />Archiver</Button> : null}{archived && mine ? <><Button type="button" size="sm" disabled={busy || !canRepublish} onClick={() => onRepublish?.(item)} title={canRepublish ? "Republier pour cette semaine" : republishReason}><RotateCcw />Republier</Button>{canDelete ? <Button type="button" size="sm" variant="ghost" disabled={busy} className="text-destructive hover:text-destructive" onClick={() => onTrash?.(item)}><Trash2 />Corbeille</Button> : null}</> : null}{item.status === "PUBLISHED" ? <span className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-primary"><CheckCircle2 className="size-4" />{item.weekStart === currentWeekStart() ? "Visible cette semaine" : "Disponible dans Articles"}</span> : null}</div></CardContent></Card>;
}

function Field({ label, id, className = "", children }: { label: string; id: string; className?: string; children: React.ReactNode }) {
  return <div className={`space-y-2 ${className}`}><Label htmlFor={id}>{label}</Label>{children}</div>;
}
