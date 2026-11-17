import { Archive, RotateCcw, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getWorkspaceHome } from "@/app/router/workspace-routing";
import { useAuth } from "@/features/authentication/use-auth";
import type { WorkflowActor } from "@/features/content-governance/types";
import { WorkflowBadge } from "@/features/contributions/components/workflow-badge";
import { requestAdminConfirmation } from "@/services/api/admin-confirmation";
import { contributionService } from "@/services/contributions/contribution.service";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { notifyError, notifySuccess } from "@/shared/components/feedback/notifications";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { formatDateTime } from "@/shared/utils/date";
import { normalizeSearchText } from "@/shared/utils/normalize-search-text";
import { CONTENT_WORKFLOW_STATUS_LABELS } from "@/shared/constants/workflow-statuses";

export function ArchivesV2Page() {
  const { session, activeMembership } = useAuth(); const navigate = useNavigate(); const [query, setQuery] = useState(""); const [, setVersion] = useState(0);
  if (!session || !activeMembership) return null;
  const basePath = getWorkspaceHome(activeMembership.workspace); const isPlatform = activeMembership.workspace.type === "HERITIA"; const needle = normalizeSearchText(query);
  const filtered = contributionService.list().filter((item) => item.status === "ARCHIVED").filter((item) => isPlatform || item.workspaceId === activeMembership.workspace.id).filter((item) => normalizeSearchText(`${item.title} ${item.category} ${item.contributorName}`).includes(needle));
  const actor: WorkflowActor = { userId: session.user.id, name: session.user.name, workspaceId: activeMembership.workspace.id, workspaceName: activeMembership.workspace.name, workspaceType: activeMembership.workspace.type, permissions: activeMembership.permissions };
  async function restore(id: string) {
    try {
      await contributionService.restore(id, actor);
      setVersion((value) => value + 1);
      notifySuccess("Contribution restaurée");
    } catch (error) {
      notifyError("La contribution n'a pas été restaurée", error instanceof Error ? error.message : undefined);
    }
  }
  async function moveToTrash(id: string, title: string) {
    const confirmed = await requestAdminConfirmation({
      title: `Envoyer « ${title} » à la corbeille ?`,
      description: "La contribution quittera les archives mais pourra encore être restaurée depuis la corbeille.",
      confirmLabel: "Envoyer à la corbeille",
      variant: "destructive",
    });
    if (!confirmed) return;
    try {
      await contributionService.moveToTrash(id);
      setVersion((value) => value + 1);
      notifySuccess("Contribution envoyée à la corbeille");
    } catch (error) {
      notifyError("La contribution n’a pas été déplacée", error instanceof Error ? error.message : undefined);
    }
  }
  return <div className="space-y-6"><PageHeader eyebrow="Conservation et traçabilité" title="Archives" description="Les éléments archivés restent conservés et consultables, distincts d’une suppression définitive." /><div className="relative"><Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher dans les archives" aria-label="Rechercher dans les archives" /></div>{filtered.length ? <div className="grid gap-4 xl:grid-cols-2">{filtered.map((item) => <Card key={item.id}><CardContent className="space-y-4 p-5"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase text-primary">{item.category}</p><h2 className="mt-2 font-semibold">{item.title}</h2></div><WorkflowBadge status={item.status} /></div><dl className="grid gap-3 text-xs sm:grid-cols-2"><div><dt className="text-muted-foreground">Auteur</dt><dd className="mt-1 font-medium">{item.contributorName}</dd></div><div><dt className="text-muted-foreground">Espace</dt><dd className="mt-1 font-medium">{item.workspaceName}</dd></div><div><dt className="text-muted-foreground">Archivage</dt><dd className="mt-1 font-medium">{formatDateTime(item.updatedAt)}</dd></div><div><dt className="text-muted-foreground">Statut précédent</dt><dd className="mt-1 font-medium">{item.archivedFromStatus ? CONTENT_WORKFLOW_STATUS_LABELS[item.archivedFromStatus] : "Non renseigné"}</dd></div></dl><div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={() => navigate(`${basePath}/contributions/${item.id}`)}>Voir la fiche</Button>{activeMembership.permissions.includes("archives.restore") ? <Button size="sm" onClick={() => void restore(item.id)}><RotateCcw /> Restaurer</Button> : null}{activeMembership.permissions.includes("articles.delete") ? <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => void moveToTrash(item.id, item.title)}><Trash2 />Corbeille</Button> : null}</div></CardContent></Card>)}</div> : <EmptyState icon={Archive} title="Aucune contribution archivée" description="Aucun élément archivé ne correspond à cette recherche." />}</div>;
}
