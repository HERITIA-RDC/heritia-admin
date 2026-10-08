import { Archive, RotateCcw, Search } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/features/authentication/use-auth";
import type { WorkflowActor } from "@/features/content-governance/types";
import { ContributionDetail } from "@/features/contributions/components/contribution-detail";
import { WorkflowBadge } from "@/features/contributions/components/workflow-badge";
import type { Contribution } from "@/features/contributions/types";
import { contributionService } from "@/services/contributions/contribution.service";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { notifySuccess } from "@/shared/components/feedback/notifications";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { formatDateTime } from "@/shared/utils/date";
import { normalizeSearchText } from "@/shared/utils/normalize-search-text";

export function ArchivesPage() {
  const { session, activeMembership } = useAuth();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("ALL");
  const [type, setType] = useState("ALL");
  const [workspace, setWorkspace] = useState("ALL");
  const [author, setAuthor] = useState("ALL");
  const [date, setDate] = useState("");
  const [, setVersion] = useState(0);
  const [selected, setSelected] = useState<Contribution | null>(null);
  if (!session || !activeMembership) return null;
  const isPlatform = activeMembership.workspace.type === "HERITIA";
  const archived = contributionService.list().filter((item) => item.status === "ARCHIVED")
    .filter((item) => isPlatform || item.workspaceId === activeMembership.workspace.id);
  const values = (key: "category" | "type" | "workspaceName" | "contributorName") => Array.from(new Set(archived.map((item) => item[key])));
  const needle = normalizeSearchText(query);
  const filtered = archived
    .filter((item) => normalizeSearchText(
      `${item.title} ${item.category} ${item.contributorName}`,
    ).includes(needle))
    .filter((item) => category === "ALL" || item.category === category)
    .filter((item) => type === "ALL" || item.type === type)
    .filter((item) => workspace === "ALL" || item.workspaceName === workspace)
    .filter((item) => author === "ALL" || item.contributorName === author)
    .filter((item) => !date || item.updatedAt.slice(0, 10) === date);
  const canRestore = activeMembership.permissions.includes("archives.restore");
  const actor: WorkflowActor = {
    userId: session.user.id,
    name: session.user.name,
    workspaceId: activeMembership.workspace.id,
    workspaceName: activeMembership.workspace.name,
    workspaceType: activeMembership.workspace.type,
    permissions: activeMembership.permissions,
  };

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Conservation et traçabilité" title="Archives" description="Les éléments archivés restent conservés, filtrables et distincts des suppressions définitives." />
      <Card><CardContent className="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-6">
        <div className="relative md:col-span-2"><Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Recherche…" aria-label="Rechercher dans les archives" /></div>
        <FilterSelect label="Catégorie" value={category} onChange={setCategory} options={values("category")} />
        <FilterSelect label="Type" value={type} onChange={setType} options={values("type")} />
        <FilterSelect label="Auteur" value={author} onChange={setAuthor} options={values("contributorName")} />
        <FilterSelect label="Workspace" value={workspace} onChange={setWorkspace} options={values("workspaceName")} />
        <Input type="date" value={date} onChange={(event) => setDate(event.target.value)} aria-label="Filtrer par date" />
      </CardContent></Card>
      {filtered.length ? <div className="grid gap-4 xl:grid-cols-2">{filtered.map((item) => <Card key={item.id}><CardContent className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold text-primary uppercase">{item.category} · {item.type.replaceAll("_", " ")}</p><h2 className="mt-2 font-semibold">{item.title}</h2></div><WorkflowBadge status={item.status} /></div>
        <dl className="grid gap-3 text-xs sm:grid-cols-2"><div><dt className="text-muted-foreground">Auteur</dt><dd className="mt-1 font-medium">{item.contributorName}</dd></div><div><dt className="text-muted-foreground">Workspace</dt><dd className="mt-1 font-medium">{item.workspaceName}</dd></div><div><dt className="text-muted-foreground">Archivé le</dt><dd className="mt-1 font-medium">{formatDateTime(item.updatedAt)}</dd></div><div><dt className="text-muted-foreground">Statut avant archivage</dt><dd className="mt-1 font-medium">{item.archivedFromStatus ?? "Non renseigné"}</dd></div></dl>
        <div className="flex gap-2"><Button variant="outline" size="sm" onClick={() => setSelected(item)}>Voir</Button>{canRestore ? <Button size="sm" onClick={() => { contributionService.restore(item.id, actor); setVersion((value) => value + 1); notifySuccess("Contribution restaurée"); }}><RotateCcw />Restaurer</Button> : null}</div>
      </CardContent></Card>)}</div> : <EmptyState icon={Archive} title="Aucune archive" description="Aucun élément archivé ne correspond aux filtres actuels." />}
      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}><DialogContent className="max-h-[94vh] max-w-5xl overflow-x-hidden overflow-y-auto">{selected ? <><DialogHeader><DialogTitle>{selected.title}</DialogTitle><DialogDescription>Copie conservée avec son historique complet.</DialogDescription></DialogHeader><div className="mt-5"><ContributionDetail contribution={selected} /></div></> : null}</DialogContent></Dialog>
    </div>
  );
}

function FilterSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: readonly string[] }) {
  return <select className="h-10 min-w-0 rounded-lg border border-input bg-card px-3 text-sm" aria-label={`Filtrer par ${label.toLocaleLowerCase("fr")}`} value={value} onChange={(event) => onChange(event.target.value)}><option value="ALL">{label} · Tous</option>{options.map((option) => <option key={option} value={option}>{option.replaceAll("_", " ")}</option>)}</select>;
}
