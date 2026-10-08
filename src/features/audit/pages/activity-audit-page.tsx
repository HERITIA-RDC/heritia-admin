import { Activity, Download, Filter, Search, ShieldCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/features/authentication/use-auth";
import { activityService } from "@/services/activity/activity.service";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { formatDateTime } from "@/shared/utils/date";
import { normalizeSearchText } from "@/shared/utils/normalize-search-text";

export function ActivityAuditPage() {
  const { session, activeMembership } = useAuth();
  const [query, setQuery] = useState("");
  const [action, setAction] = useState("ALL");
  const [workspace, setWorkspace] = useState("ALL");
  const [, setVersion] = useState(0);

  useEffect(() => {
    const refresh = () => setVersion((value) => value + 1);
    window.addEventListener("heritia:activity-updated", refresh);
    return () => window.removeEventListener("heritia:activity-updated", refresh);
  }, []);

  const allowedWorkspaceIds = useMemo(
    () => session?.user.memberships.map((item) => item.workspace.id) ?? [],
    [session],
  );
  if (!session || !activeMembership) return null;

  const canSeeAll = activeMembership.workspace.type === "HERITIA";
  const items = activityService.list(canSeeAll ? undefined : allowedWorkspaceIds);
  const actions = Array.from(new Set(items.map((item) => item.action))).sort();
  const workspaces = Array.from(new Set(items.map((item) => item.workspaceName))).sort();
  const needle = normalizeSearchText(query);
  const filtered = items.filter((item) => {
    const haystack = normalizeSearchText(
      `${item.action} ${item.actorName} ${item.resourceLabel} ${item.workspaceName}`,
    );
    return (!needle || haystack.includes(needle))
      && (action === "ALL" || item.action === action)
      && (workspace === "ALL" || item.workspaceName === workspace);
  });

  function exportCsv() {
    const quote = (value: string) => `"${value.replaceAll('"', '""')}"`;
    const rows = [
      ["Date", "Action", "Actor", "Resource", "Type", "Workspace", "Metadata"],
      ...filtered.map((item) => [
        item.timestamp,
        item.action,
        item.actorName,
        item.resourceLabel,
        item.resourceType,
        item.workspaceName,
        JSON.stringify(item.metadata),
      ]),
    ];
    const csv = rows.map((row) => row.map(quote).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `heritia-activity-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Traceability and accountability"
        title="Activity history"
        description="An actionable record of validations, publications, assignments, permissions, and resource changes."
        actions={<Button variant="outline" onClick={exportCsv} disabled={!filtered.length}><Download />Export CSV</Button>}
      />

      <section className="grid gap-3 sm:grid-cols-3" aria-label="Audit summary">
        <Metric icon={Activity} label="Visible events" value={String(filtered.length)} />
        <Metric icon={ShieldCheck} label="Distinct actors" value={String(new Set(filtered.map((item) => item.actorId)).size)} />
        <Metric icon={Filter} label="Workspaces" value={String(new Set(filtered.map((item) => item.workspaceId)).size)} />
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>Search by actor, action, resource, or workspace.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_240px_240px]">
          <label className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
            <span className="sr-only">Search history</span>
            <Input value={query} onChange={(event) => setQuery(event.target.value)} className="pl-9" placeholder="Actor, resource, action…" />
          </label>
          <select value={action} onChange={(event) => setAction(event.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm" aria-label="Filter by action">
            <option value="ALL">All actions</option>
            {actions.map((item) => <option key={item} value={item}>{item.replaceAll("_", " ")}</option>)}
          </select>
          <select value={workspace} onChange={(event) => setWorkspace(event.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm" aria-label="Filter by workspace">
            <option value="ALL">All workspaces</option>
            {workspaces.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {filtered.length ? (
            <ol className="divide-y">
              {filtered.map((item) => (
                <li key={item.id} className="grid gap-3 p-4 sm:p-5 lg:grid-cols-[170px_minmax(0,1fr)_auto]">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">{formatDateTime(item.timestamp)}</p>
                    <p className="mt-1 text-sm font-semibold">{item.actorName}</p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{item.action.replaceAll("_", " ")}</p>
                    <p className="mt-1 truncate text-sm text-muted-foreground">{item.resourceLabel} · {item.resourceType}</p>
                    {Object.keys(item.metadata).length ? (
                      <p className="mt-2 break-words text-xs leading-5 text-muted-foreground">
                        {Object.entries(item.metadata).map(([key, value]) => `${key}: ${value}`).join(" · ")}
                      </p>
                    ) : null}
                  </div>
                  <Badge variant="outline" className="h-fit w-fit">{item.workspaceName}</Badge>
                </li>
              ))}
            </ol>
          ) : (
            <p className="p-10 text-center text-sm text-muted-foreground">No event matches the current filters.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Activity;
  label: string;
  value: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary"><Icon className="size-5" /></span>
        <div><p className="text-2xl font-bold">{value}</p><p className="text-sm text-muted-foreground">{label}</p></div>
      </CardContent>
    </Card>
  );
}

