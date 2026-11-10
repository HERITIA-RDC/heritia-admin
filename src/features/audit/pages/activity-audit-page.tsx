import { Activity, Download, Filter, Search, ShieldCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/features/authentication/use-auth";
import {
  formatActivityMetadata,
  getActivityActionLabel,
  getActivityResourceLabel,
} from "@/features/audit/activity-labels";
import { activityService } from "@/services/activity/activity.service";
import { EmptyState } from "@/shared/components/feedback/empty-state";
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
      ["Date", "Action", "Acteur", "Ressource", "Type", "Espace", "Métadonnées"],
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
        eyebrow="Traçabilité et responsabilité"
        title="Historique d’activité"
        description="Un registre exploitable des validations, publications, attributions, permissions et modifications de ressources."
        actions={<Button variant="outline" onClick={exportCsv} disabled={!filtered.length}><Download />Exporter en CSV</Button>}
      />

      <section className="grid gap-3 sm:grid-cols-3" aria-label="Synthèse de l’audit">
        <Metric icon={Activity} label="Événements visibles" value={String(filtered.length)} />
        <Metric icon={ShieldCheck} label="Acteurs distincts" value={String(new Set(filtered.map((item) => item.actorId)).size)} />
        <Metric icon={Filter} label="Espaces" value={String(new Set(filtered.map((item) => item.workspaceId)).size)} />
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Filtres</CardTitle>
          <CardDescription>Recherchez par acteur, action, ressource ou espace.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_240px_240px]">
          <label className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
            <span className="sr-only">Rechercher dans l’historique</span>
            <Input value={query} onChange={(event) => setQuery(event.target.value)} className="pl-9" placeholder="Acteur, ressource, action…" />
          </label>
          <select value={action} onChange={(event) => setAction(event.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm" aria-label="Filtrer par action">
            <option value="ALL">Toutes les actions</option>
            {actions.map((item) => <option key={item} value={item}>{getActivityActionLabel(item)}</option>)}
          </select>
          <select value={workspace} onChange={(event) => setWorkspace(event.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm" aria-label="Filtrer par espace">
            <option value="ALL">Tous les espaces</option>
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
                    <p className="text-sm font-semibold">{getActivityActionLabel(item.action)}</p>
                    <p className="mt-1 truncate text-sm text-muted-foreground">{item.resourceLabel} · {getActivityResourceLabel(item.resourceType)}</p>
                    {Object.keys(item.metadata).length ? (
                      <p className="mt-2 break-words text-xs leading-5 text-muted-foreground">
                        {formatActivityMetadata(item.metadata)}
                      </p>
                    ) : null}
                  </div>
                  <Badge variant="outline" className="h-fit w-fit">{item.workspaceName}</Badge>
                </li>
              ))}
            </ol>
          ) : (
            <EmptyState compact icon={Activity} title="Aucune activité" description="Les actions administratives enregistrées apparaîtront ici." className="m-4" />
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

