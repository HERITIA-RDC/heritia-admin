import { Archive, Eye, FilePlus2, Filter, Pencil, Plus, Search, Send } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getWorkspaceHome } from "@/app/router/workspace-routing";
import { useAuth } from "@/features/authentication/use-auth";
import type { WorkflowActor } from "@/features/content-governance/types";
import { WorkflowBadge } from "@/features/contributions/components/workflow-badge";
import type { Contribution, ContributionType } from "@/features/contributions/types";
import { contributionTypeLabels } from "@/features/contributions/labels";
import { contributionService } from "@/services/contributions/contribution.service";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { notifyError, notifySuccess } from "@/shared/components/feedback/notifications";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { ConfirmDialog } from "@/shared/components/overlays/confirm-dialog";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { formatDateTime } from "@/shared/utils/date";
import { normalizeSearchText } from "@/shared/utils/normalize-search-text";

const contributionTypes: readonly { value: ContributionType; label: string }[] = [
  { value: "ARTICLE", label: "Article" }, { value: "MUSEUM_OBJECT", label: "Objet de musée" },
  { value: "RESEARCH", label: "Recherche" }, { value: "EDUCATIONAL_RESOURCE", label: "Ressource pédagogique" },
  { value: "PARK_OBSERVATION", label: "Observation de parc" }, { value: "HERITAGE_RECORD", label: "Fiche patrimoniale" },
  { value: "STORY", label: "Récit" }, { value: "ARCHIVE", label: "Archive" },
  { value: "NATURAL_HERITAGE", label: "Patrimoine naturel" }, { value: "EXPEDITION", label: "Expédition" },
  { value: "COMMUNITY_CONTRIBUTION", label: "Contribution communautaire" }, { value: "EVENT", label: "Événement" },
  { value: "MULTIMEDIA_REPORT", label: "Reportage multimédia" },
];

export function ContributionsIndexPage() {
  const { session, activeMembership } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [contributions, setContributions] = useState(contributionService.list());
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState(searchParams.get("status") ?? "ALL");
  const [type, setType] = useState("ALL");
  const [archiveTarget, setArchiveTarget] = useState<Contribution | null>(null);

  useEffect(() => {
    const refresh = () => setContributions(contributionService.list());
    window.addEventListener("heritia:contributions-updated", refresh);
    return () => window.removeEventListener("heritia:contributions-updated", refresh);
  }, []);

  const membership = activeMembership;
  const basePath = membership ? getWorkspaceHome(membership.workspace) : "/admin";
  const isPlatform = membership?.workspace.type === "HERITIA";
  const filtered = useMemo(() => {
    if (!membership) return [];
    const scoped = isPlatform ? contributions : contributions.filter((item) => item.workspaceId === membership.workspace.id);
    const needle = normalizeSearchText(query);
    return scoped.filter((item) => item.status !== "ARCHIVED").filter((item) => {
      const haystack = normalizeSearchText(`${item.title} ${item.category} ${item.contributorName} ${item.workspaceName}`);
      return (!needle || haystack.includes(needle)) && (status === "ALL" || item.status === status) && (type === "ALL" || item.type === type);
    });
  }, [contributions, isPlatform, membership, query, status, type]);

  if (!session || !membership) return null;
  const actor: WorkflowActor = { userId: session.user.id, name: session.user.name, workspaceId: membership.workspace.id, workspaceName: membership.workspace.name, workspaceType: membership.workspace.type, permissions: membership.permissions };
  const canCreate = membership.permissions.includes("articles.create");
  const canSubmit = membership.permissions.includes("articles.submit");
  const submit = async (item: Contribution) => {
    try {
      await contributionService.transition(item.id, "SUBMITTED", actor, item.status === "REVISION_REQUIRED" ? "Soumise à nouveau" : "Soumise");
      notifySuccess("Contribution soumise", "HERITIA peut maintenant l’examiner.");
    } catch (error) {
      notifyError("La contribution n'a pas été soumise", error instanceof Error ? error.message : undefined);
    }
  };

  return <div className="space-y-6">
    <PageHeader eyebrow={isPlatform ? "Tous les espaces" : "Production de contenu"} title="Contributions" description={isPlatform ? "Examinez les contenus de chaque provenance. Les décisions éditoriales restent centralisées dans HERITIA." : "Créez, enrichissez, prévisualisez puis soumettez vos contenus à HERITIA."} actions={canCreate ? <Button onClick={() => navigate(`${basePath}/contributions/new`)}><Plus /> Nouvelle contribution</Button> : undefined} />
    <Card><CardContent className="p-4"><div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_220px_220px]">
      <div className="relative"><Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" /><Input value={query} onChange={(event) => setQuery(event.target.value)} className="pl-9" placeholder="Rechercher par titre, auteur ou catégorie" aria-label="Rechercher des contributions" /></div>
      <Select value={status} onValueChange={setStatus}><SelectTrigger aria-label="Filtrer par statut"><Filter /><SelectValue /></SelectTrigger><SelectContent><SelectItem value="ALL">Tous les statuts</SelectItem><SelectItem value="DRAFT">Brouillon</SelectItem><SelectItem value="SUBMITTED">Soumise</SelectItem><SelectItem value="UNDER_REVIEW">En cours d’examen</SelectItem><SelectItem value="APPROVED">Approuvée</SelectItem><SelectItem value="PUBLISHED">Publiée</SelectItem><SelectItem value="REVISION_REQUIRED">Révision demandée</SelectItem><SelectItem value="REJECTED">Rejetée</SelectItem></SelectContent></Select>
      <Select value={type} onValueChange={setType}><SelectTrigger aria-label="Filtrer par type"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="ALL">Tous les types</SelectItem>{contributionTypes.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent></Select>
    </div></CardContent></Card>
    {filtered.length ? <div className="grid gap-4 xl:grid-cols-2">{filtered.map((item) => {
      const canEdit = item.contributorId === session.user.id && ["DRAFT", "REVISION_REQUIRED"].includes(item.status);
      const canArchive = membership.permissions.includes("articles.archive")
        && (isPlatform || item.workspaceId === membership.workspace.id);
      return <Card key={item.id} className="overflow-hidden transition-colors hover:border-primary/30"><CardContent className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="text-xs font-semibold tracking-wide text-primary uppercase">{item.category} · {contributionTypeLabels[item.type]}</p><h2 className="mt-2 text-lg font-semibold leading-6">{item.title}</h2></div><WorkflowBadge status={item.status} /></div>
        <p className="text-sm leading-6 text-muted-foreground">{item.shortDescription}</p>
        <dl className="grid gap-3 border-y py-3 text-xs sm:grid-cols-2"><div><dt className="text-muted-foreground">Contributeur</dt><dd className="mt-1 font-medium">{item.contributorName}</dd></div><div><dt className="text-muted-foreground">Espace</dt><dd className="mt-1 font-medium">{item.workspaceName}</dd></div><div><dt className="text-muted-foreground">Mise à jour</dt><dd className="mt-1 font-medium">{formatDateTime(item.updatedAt)}</dd></div><div><dt className="text-muted-foreground">Pièces jointes</dt><dd className="mt-1 font-medium">{item.media.length}</dd></div></dl>
        <div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={() => navigate(`${basePath}/contributions/${item.id}`)}><Eye /> Voir le détail</Button>{canEdit ? <Button variant="outline" size="sm" onClick={() => navigate(`${basePath}/contributions/${item.id}/edit`)}><Pencil /> Modifier</Button> : null}{canEdit && canSubmit ? <Button size="sm" onClick={() => submit(item)}><Send /> Soumettre</Button> : null}{canArchive ? <Button variant="ghost" size="sm" onClick={() => setArchiveTarget(item)}><Archive /> Archiver</Button> : null}</div>
      </CardContent></Card>;
    })}</div> : <EmptyState icon={FilePlus2} title="Aucune contribution trouvée" description="Modifiez les filtres ou créez la première contribution de cet espace." action={canCreate ? <Button onClick={() => navigate(`${basePath}/contributions/new`)}><Plus /> Nouvelle contribution</Button> : undefined} />}
    <ConfirmDialog open={Boolean(archiveTarget)} onOpenChange={(open) => !open && setArchiveTarget(null)} title="Archiver cette contribution ?" description="Son statut précédent et tout son historique seront conservés. Elle pourra être restaurée selon vos permissions." confirmLabel="Archiver" variant="destructive" onConfirm={async () => { if (!archiveTarget) return; try { await contributionService.archive(archiveTarget.id, actor, true); setArchiveTarget(null); notifySuccess("Contribution archivée"); } catch (error) { notifyError("La contribution n'a pas été archivée", error instanceof Error ? error.message : undefined); } }} />
  </div>;
}
