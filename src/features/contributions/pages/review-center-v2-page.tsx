import { Eye, FileCheck2, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { WorkflowBadge } from "@/features/contributions/components/workflow-badge";
import { contributionService } from "@/services/contributions/contribution.service";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { formatDateTime } from "@/shared/utils/date";
import { normalizeSearchText } from "@/shared/utils/normalize-search-text";
import type { ContentWorkflowStatus } from "@/shared/types";
import { CONTENT_WORKFLOW_STATUS_LABELS } from "@/shared/constants/workflow-statuses";

const statuses: readonly ContentWorkflowStatus[] = ["SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED", "PUBLISHED"];

export function ReviewCenterV2Page() {
  const navigate = useNavigate();
  const [items, setItems] = useState(contributionService.list());
  const [query, setQuery] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  useEffect(() => { const refresh = () => setItems(contributionService.list()); window.addEventListener("heritia:contributions-updated", refresh); return () => window.removeEventListener("heritia:contributions-updated", refresh); }, []);
  const status = searchParams.get("status") ?? "ALL";
  const needle = normalizeSearchText(query);
  const filtered = items.filter((item) => statuses.includes(item.status)).filter((item) => status === "ALL" || item.status === status).filter((item) => normalizeSearchText(`${item.title} ${item.contributorName} ${item.workspaceName} ${item.category}`).includes(needle));
  return <div className="space-y-6">
    <PageHeader eyebrow="Administration centrale HERITIA" title="Validation des contenus" description="Ouvrez chaque contribution, contrôlez sa provenance et son historique, puis enregistrez une décision centrale." />
    <Card><CardContent className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_220px]"><div className="relative"><Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={query} onChange={(event) => setQuery(event.target.value)} className="pl-9" placeholder="Rechercher un contenu, un auteur, une institution ou une catégorie" aria-label="Rechercher dans la file de validation" /></div><select value={status} onChange={(event) => setSearchParams(event.target.value === "ALL" ? {} : { status: event.target.value })} className="h-10 rounded-lg border border-input bg-background px-3 text-sm" aria-label="Filtrer la file par statut"><option value="ALL">Tous les statuts</option>{statuses.map((value) => <option key={value} value={value}>{CONTENT_WORKFLOW_STATUS_LABELS[value]}</option>)}</select></CardContent></Card>
    {filtered.length ? <Card className="overflow-hidden"><div className="overflow-x-auto"><table className="w-full min-w-[860px] text-left text-sm"><thead className="border-b bg-muted/40 text-xs text-muted-foreground"><tr><th className="px-5 py-3">Contribution</th><th className="px-5 py-3">Auteur / institution</th><th className="px-5 py-3">Priorité</th><th className="px-5 py-3">Examinateur</th><th className="px-5 py-3">Statut</th><th className="px-5 py-3 text-right">Action</th></tr></thead><tbody className="divide-y">{filtered.map((item) => <tr key={item.id} className="hover:bg-muted/30"><td className="px-5 py-4"><p className="font-semibold">{item.title}</p><p className="mt-1 text-xs text-muted-foreground">{item.category} · {formatDateTime(item.submittedAt ?? item.updatedAt)}</p></td><td className="px-5 py-4"><p>{item.contributorName}</p><p className="text-xs text-muted-foreground">{item.institution}</p></td><td className="px-5 py-4">{item.priority === "URGENT" ? "Urgente" : item.priority === "HIGH" ? "Haute" : item.priority === "LOW" ? "Faible" : "Normale"}</td><td className="px-5 py-4">{item.reviewer ?? "Non attribué"}</td><td className="px-5 py-4"><WorkflowBadge status={item.status} /></td><td className="px-5 py-4 text-right"><Button variant="outline" size="sm" onClick={() => navigate(`/admin/contributions/${item.id}`)}><Eye /> Examiner</Button></td></tr>)}</tbody></table></div></Card> : <EmptyState icon={FileCheck2} title="La file de validation est vide" description="Aucune contribution ne correspond à la recherche actuelle." />}
  </div>;
}
