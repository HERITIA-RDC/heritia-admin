import { Bell, CheckCheck, ExternalLink, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/features/authentication/use-auth";
import type { HeritiaNotification } from "@/features/notifications/types";
import { notificationService } from "@/services/notifications/notification.service";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { formatDateTime } from "@/shared/utils/date";
import { normalizeSearchText } from "@/shared/utils/normalize-search-text";

export function NotificationsPage() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<"ALL" | "UNREAD" | "READ">("ALL");
  const [category, setCategory] = useState("ALL");
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<readonly HeritiaNotification[]>([]);
  const workspaceIds = useMemo(
    () => session?.user.memberships.map(({ workspace }) => workspace.id) ?? [],
    [session],
  );

  useEffect(() => {
    if (!session) return;
    const refresh = () => setItems(
      notificationService.listFor(session.user.id, workspaceIds),
    );
    refresh();
    window.addEventListener("heritia:notifications-updated", refresh);
    return () => window.removeEventListener("heritia:notifications-updated", refresh);
  }, [session, workspaceIds]);

  if (!session) return null;
  const categories = Array.from(new Set(items.map((item) => item.category)));
  const filtered = items
    .filter((item) => filter === "ALL" || (filter === "READ" ? item.read : !item.read))
    .filter((item) => category === "ALL" || item.category === category)
    .filter((item) => normalizeSearchText(
      `${item.actor} ${item.action} ${item.resource} ${item.workspaceName}`,
    ).includes(normalizeSearchText(query)));
  const unreadCount = items.filter((item) => !item.read).length;

  function openNotification(item: HeritiaNotification) {
    notificationService.mark(item.id, true);
    if (item.resourcePath) navigate(item.resourcePath);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Updates and actions"
        title="Notification center"
        description={`${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}. The system audit remains available separately.`}
        actions={
          <Button
            variant="outline"
            onClick={() => notificationService.markAll(session.user.id, workspaceIds)}
          >
            <CheckCheck />
            Mark all as read
          </Button>
        }
      />
      <Card>
        <CardContent className="grid gap-3 p-4 lg:grid-cols-[1fr_auto_auto]">
          <div className="relative">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input className="pl-9" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search notifications" aria-label="Search notifications" />
          </div>
          <div className="flex rounded-lg border p-1" aria-label="Filter by read state">
            {(["ALL", "UNREAD", "READ"] as const).map((value) => (
              <Button key={value} size="sm" variant={filter === value ? "primary" : "ghost"} onClick={() => setFilter(value)}>
                {value === "ALL" ? "All" : value === "UNREAD" ? "Unread" : "Read"}
              </Button>
            ))}
          </div>
          <select className="h-10 rounded-lg border border-input bg-card px-3 text-sm" value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter by category">
            <option value="ALL">All categories</option>
            {categories.map((value) => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}
          </select>
        </CardContent>
      </Card>
      {filtered.length ? (
        <div className="space-y-3">
          {filtered.map((item) => (
            <Card key={item.id} className={!item.read ? "border-primary/30 bg-secondary/20" : undefined}>
              <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary"><Bell className="size-5" /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm"><span className="font-semibold">{item.actor}</span> {item.action} <span className="font-semibold">« {item.resource} »</span>.</p>
                    {!item.read ? <Badge variant="primary">Unread</Badge> : null}
                  </div>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.detail}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{item.workspaceName} · {formatDateTime(item.createdAt)} · {item.category.replaceAll("_", " ")}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  {item.read ? <Button variant="ghost" size="sm" onClick={() => notificationService.mark(item.id, false)}>Mark unread</Button> : <Button variant="ghost" size="sm" onClick={() => notificationService.mark(item.id, true)}>Mark read</Button>}
                  {item.resourcePath ? <Button variant="outline" size="sm" onClick={() => openNotification(item)}>Open <ExternalLink /></Button> : null}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : <EmptyState icon={Bell} title="No notifications" description="No notifications match the current filters." />}
    </div>
  );
}
