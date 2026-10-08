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
    <PageHeader eyebrow="HERITIA central administration" title="Content validation" description="Open each contribution in its dedicated review page, inspect its source and history, then record a central decision." />
    <Card><CardContent className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_220px]"><div className="relative"><Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={query} onChange={(event) => setQuery(event.target.value)} className="pl-9" placeholder="Search content, author, institution, or category" aria-label="Search validation queue" /></div><select value={status} onChange={(event) => setSearchParams(event.target.value === "ALL" ? {} : { status: event.target.value })} className="h-10 rounded-lg border border-input bg-background px-3 text-sm" aria-label="Filter validation queue by status"><option value="ALL">All statuses</option>{statuses.map((value) => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}</select></CardContent></Card>
    {filtered.length ? <Card className="overflow-hidden"><div className="overflow-x-auto"><table className="w-full min-w-[860px] text-left text-sm"><thead className="border-b bg-muted/40 text-xs text-muted-foreground"><tr><th className="px-5 py-3">Contribution</th><th className="px-5 py-3">Author / institution</th><th className="px-5 py-3">Priority</th><th className="px-5 py-3">Reviewer</th><th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">Action</th></tr></thead><tbody className="divide-y">{filtered.map((item) => <tr key={item.id} className="hover:bg-muted/30"><td className="px-5 py-4"><p className="font-semibold">{item.title}</p><p className="mt-1 text-xs text-muted-foreground">{item.category} · {formatDateTime(item.submittedAt ?? item.updatedAt)}</p></td><td className="px-5 py-4"><p>{item.contributorName}</p><p className="text-xs text-muted-foreground">{item.institution}</p></td><td className="px-5 py-4">{item.priority}</td><td className="px-5 py-4">{item.reviewer ?? "Unassigned"}</td><td className="px-5 py-4"><WorkflowBadge status={item.status} /></td><td className="px-5 py-4 text-right"><Button variant="outline" size="sm" onClick={() => navigate(`/admin/contributions/${item.id}`)}><Eye /> Open review</Button></td></tr>)}</tbody></table></div></Card> : <EmptyState icon={FileCheck2} title="Validation queue is empty" description="No contribution matches the current search." />}
  </div>;
}
