import { Bell, CheckCheck, ExternalLink, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/features/authentication/use-auth";
import type { HeritiaNotification, NotificationCategory } from "@/features/notifications/types";
import { notificationService } from "@/services/notifications/notification.service";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { notifyError } from "@/shared/components/feedback/notifications";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { formatDateTime } from "@/shared/utils/date";
import { normalizeSearchText } from "@/shared/utils/normalize-search-text";

const categoryLabels: Record<NotificationCategory, string> = {
  CONTRIBUTION: "Contribution",
  REVIEW: "Examen",
  REVISION_REQUIRED: "Révision demandée",
  APPROVAL: "Approbation",
  PUBLICATION: "Publication",
  REJECTION: "Rejet",
  VERIFICATION: "Vérification",
  ASSIGNMENT: "Mission",
  MESSAGE: "Message",
  PERMISSION: "Permission",
  EXPEDITION: "Expédition",
  PLAYER: "Joueur",
  WORKSPACE: "Espace",
  SECURITY: "Sécurité",
  SYSTEM: "Système",
};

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

  async function mark(item: HeritiaNotification, read: boolean) {
    try {
      await notificationService.mark(item.id, read, session!.user.id);
    } catch (error) {
      notifyError("La notification n'a pas été mise à jour", error instanceof Error ? error.message : undefined);
    }
  }

  async function openNotification(item: HeritiaNotification) {
    await mark(item, true);
    if (item.resourcePath) navigate(item.resourcePath);
  }

  async function markAll() {
    try {
      await notificationService.markAll(session!.user.id, workspaceIds);
    } catch (error) {
      notifyError("Les notifications n'ont pas été mises à jour", error instanceof Error ? error.message : undefined);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Mises à jour et actions"
        title="Centre de notifications"
        description={`${unreadCount} notification${unreadCount > 1 ? "s" : ""} non lue${unreadCount > 1 ? "s" : ""}. L’historique d’activité reste disponible séparément.`}
        actions={
          <Button
            variant="outline"
            onClick={() => void markAll()}
            disabled={!items.length}
          >
            <CheckCheck />
            Tout marquer comme lu
          </Button>
        }
      />
      <Card>
        <CardContent className="grid gap-3 p-4 lg:grid-cols-[1fr_auto_auto]">
          <div className="relative">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input className="pl-9" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher dans les notifications" aria-label="Rechercher dans les notifications" />
          </div>
          <div className="flex rounded-lg border p-1" aria-label="Filtrer selon l’état de lecture">
            {(["ALL", "UNREAD", "READ"] as const).map((value) => (
              <Button key={value} size="sm" variant={filter === value ? "primary" : "ghost"} onClick={() => setFilter(value)}>
                {value === "ALL" ? "Toutes" : value === "UNREAD" ? "Non lues" : "Lues"}
              </Button>
            ))}
          </div>
          <select className="h-10 rounded-lg border border-input bg-card px-3 text-sm" value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filtrer par catégorie">
            <option value="ALL">Toutes les catégories</option>
            {categories.map((value) => <option key={value} value={value}>{categoryLabels[value]}</option>)}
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
                    {!item.read ? <Badge variant="primary">Non lue</Badge> : null}
                  </div>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.detail}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{item.workspaceName} · {formatDateTime(item.createdAt)} · {categoryLabels[item.category]}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  {item.read ? <Button variant="ghost" size="sm" onClick={() => void mark(item, false)}>Marquer non lue</Button> : <Button variant="ghost" size="sm" onClick={() => void mark(item, true)}>Marquer comme lue</Button>}
                  {item.resourcePath ? <Button variant="outline" size="sm" onClick={() => void openNotification(item)}>Ouvrir <ExternalLink /></Button> : null}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : <EmptyState icon={Bell} title="Aucune notification" description="Aucune notification ne correspond aux filtres actuels." />}
    </div>
  );
}
