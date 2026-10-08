import { Archive, Eye, FilePlus2, Filter, Pencil, Plus, Search, Send } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getWorkspaceHome } from "@/app/router/workspace-routing";
import { useAuth } from "@/features/authentication/use-auth";
import type { WorkflowActor } from "@/features/content-governance/types";
import { WorkflowBadge } from "@/features/contributions/components/workflow-badge";
import type { Contribution, ContributionType } from "@/features/contributions/types";
import { contributionService } from "@/services/contributions/contribution.service";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { notifySuccess } from "@/shared/components/feedback/notifications";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { ConfirmDialog } from "@/shared/components/overlays/confirm-dialog";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { formatDateTime } from "@/shared/utils/date";
import { normalizeSearchText } from "@/shared/utils/normalize-search-text";

const contributionTypes: readonly { value: ContributionType; label: string }[] = [
  { value: "ARTICLE", label: "Article" }, { value: "MUSEUM_OBJECT", label: "Museum object" },
  { value: "RESEARCH", label: "Research" }, { value: "EDUCATIONAL_RESOURCE", label: "Educational resource" },
  { value: "PARK_OBSERVATION", label: "Park observation" }, { value: "HERITAGE_RECORD", label: "Heritage record" },
  { value: "STORY", label: "Story" }, { value: "ARCHIVE", label: "Archive" },
  { value: "NATURAL_HERITAGE", label: "Natural heritage" }, { value: "EXPEDITION", label: "Expedition" },
  { value: "COMMUNITY_CONTRIBUTION", label: "Community contribution" }, { value: "EVENT", label: "Event" },
  { value: "MULTIMEDIA_REPORT", label: "Multimedia report" },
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
  const submit = (item: Contribution) => {
    contributionService.transition(item.id, "SUBMITTED", actor, item.status === "REVISION_REQUIRED" ? "Resubmitted" : "Submitted");
    notifySuccess("Contribution submitted", "HERITIA can now review it.");
  };

  return <div className="space-y-6">
    <PageHeader eyebrow={isPlatform ? "All workspaces" : "Content production"} title="Contributions" description={isPlatform ? "Review content from every source. Editorial decisions remain in the central validation center." : "Create, enrich, preview, and submit content to HERITIA."} actions={canCreate ? <Button onClick={() => navigate(`${basePath}/contributions/new`)}><Plus /> New contribution</Button> : undefined} />
    <Card><CardContent className="p-4"><div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_220px_220px]">
      <div className="relative"><Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" /><Input value={query} onChange={(event) => setQuery(event.target.value)} className="pl-9" placeholder="Search by title, author, or category" aria-label="Search contributions" /></div>
      <Select value={status} onValueChange={setStatus}><SelectTrigger aria-label="Filter by status"><Filter /><SelectValue /></SelectTrigger><SelectContent><SelectItem value="ALL">All statuses</SelectItem><SelectItem value="DRAFT">Draft</SelectItem><SelectItem value="SUBMITTED">Submitted</SelectItem><SelectItem value="UNDER_REVIEW">Under review</SelectItem><SelectItem value="APPROVED">Approved</SelectItem><SelectItem value="PUBLISHED">Published</SelectItem><SelectItem value="REVISION_REQUIRED">Revision required</SelectItem><SelectItem value="REJECTED">Rejected</SelectItem></SelectContent></Select>
      <Select value={type} onValueChange={setType}><SelectTrigger aria-label="Filter by type"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="ALL">All types</SelectItem>{contributionTypes.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent></Select>
    </div></CardContent></Card>
    {filtered.length ? <div className="grid gap-4 xl:grid-cols-2">{filtered.map((item) => {
      const canEdit = item.contributorId === session.user.id && ["DRAFT", "REVISION_REQUIRED"].includes(item.status);
      return <Card key={item.id} className="overflow-hidden transition-colors hover:border-primary/30"><CardContent className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="text-xs font-semibold tracking-wide text-primary uppercase">{item.category} · {item.type.replaceAll("_", " ")}</p><h2 className="mt-2 text-lg font-semibold leading-6">{item.title}</h2></div><WorkflowBadge status={item.status} /></div>
        <p className="text-sm leading-6 text-muted-foreground">{item.shortDescription}</p>
        <dl className="grid gap-3 border-y py-3 text-xs sm:grid-cols-2"><div><dt className="text-muted-foreground">Contributor</dt><dd className="mt-1 font-medium">{item.contributorName}</dd></div><div><dt className="text-muted-foreground">Workspace</dt><dd className="mt-1 font-medium">{item.workspaceName}</dd></div><div><dt className="text-muted-foreground">Updated</dt><dd className="mt-1 font-medium">{formatDateTime(item.updatedAt)}</dd></div><div><dt className="text-muted-foreground">Attachments</dt><dd className="mt-1 font-medium">{item.media.length}</dd></div></dl>
        <div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={() => navigate(`${basePath}/contributions/${item.id}`)}><Eye /> View details</Button>{canEdit ? <Button variant="outline" size="sm" onClick={() => navigate(`${basePath}/contributions/${item.id}/edit`)}><Pencil /> Edit</Button> : null}{canEdit && canSubmit ? <Button size="sm" onClick={() => submit(item)}><Send /> Submit</Button> : null}{canEdit && membership.permissions.includes("articles.archive") ? <Button variant="ghost" size="sm" onClick={() => setArchiveTarget(item)}><Archive /> Archive</Button> : null}</div>
      </CardContent></Card>;
    })}</div> : <EmptyState icon={FilePlus2} title="No contributions found" description="Adjust the filters or create the first contribution for this workspace." action={canCreate ? <Button onClick={() => navigate(`${basePath}/contributions/new`)}><Plus /> New contribution</Button> : undefined} />}
    <ConfirmDialog open={Boolean(archiveTarget)} onOpenChange={(open) => !open && setArchiveTarget(null)} title="Archive this contribution?" description="It will retain its previous status and complete history, and can be restored according to your permissions." confirmLabel="Archive" variant="destructive" onConfirm={() => { if (!archiveTarget) return; contributionService.archive(archiveTarget.id, actor); setArchiveTarget(null); notifySuccess("Contribution archived"); }} />
  </div>;
}
