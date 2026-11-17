import { ArchiveRestore, Boxes, CalendarDays, RotateCcw, ShieldAlert, Trash2, UserRound } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/features/authentication/use-auth";
import { requestAdminConfirmation } from "@/services/api/admin-confirmation";
import { trashService, type TrashItem } from "@/services/trash/trash.service";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { notifyError, notifySuccess } from "@/shared/components/feedback/notifications";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Checkbox } from "@/shared/components/ui/checkbox";
import { formatDateTime } from "@/shared/utils/date";

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Réessayez dans un instant.";
}

export function TrashPage() {
  const { activeMembership } = useAuth();
  const [items, setItems] = useState<TrashItem[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const platform = activeMembership?.workspace.type === "HERITIA";
  const workspaceId = platform ? undefined : activeMembership?.workspace.id;
  const canRestore = activeMembership?.permissions.includes("archives.restore") ?? false;
  const canDestroy = activeMembership?.permissions.includes("articles.delete") ?? false;
  const selectedItems = useMemo(() => items.filter((item) => selected.has(item.id)), [items, selected]);

  async function refresh() {
    const next = await trashService.list(workspaceId);
    setItems(next);
    setSelected((current) => new Set([...current].filter((id) => next.some((item) => item.id === id))));
  }

  useEffect(() => {
    let active = true;
    trashService.list(workspaceId).then((next) => {
      if (active) setItems(next);
    }).catch((error: unknown) => {
      if (active) notifyError("Impossible de charger la corbeille", errorMessage(error));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [workspaceId]);

  if (!activeMembership) return null;

  function toggle(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    setSelected((current) => current.size === items.length ? new Set() : new Set(items.map((item) => item.id)));
  }

  async function restoreSelection() {
    if (!selectedItems.length || busy) return;
    const confirmed = await requestAdminConfirmation({
      title: `Restaurer ${selectedItems.length} élément(s) ?`,
      description: "Les éléments sélectionnés retrouveront leur emplacement et leur statut précédents dans l’administration.",
      confirmLabel: "Restaurer",
    });
    if (!confirmed) return;
    setBusy(true);
    try {
      await trashService.restore(selectedItems.map((item) => item.id));
      await refresh();
      notifySuccess("Éléments restaurés", `${selectedItems.length} élément(s) ont retrouvé leur emplacement.`);
    } catch (error) {
      notifyError("Restauration impossible", errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function destroySelection() {
    if (!selectedItems.length || busy) return;
    const confirmed = await requestAdminConfirmation({
      title: `Supprimer définitivement ${selectedItems.length} élément(s) ?`,
      description: "Cette action est irréversible. Les éléments sélectionnés et leurs données ne pourront plus être restaurés.",
      confirmLabel: "Supprimer à jamais",
      variant: "destructive",
    });
    if (!confirmed) return;
    setBusy(true);
    try {
      await trashService.destroy(selectedItems.map((item) => item.id));
      await refresh();
      notifySuccess("Suppression définitive effectuée");
    } catch (error) {
      notifyError("Suppression impossible", errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function emptyTrash() {
    if (!items.length || busy) return;
    const confirmed = await requestAdminConfirmation({
      title: "Vider toute la corbeille ?",
      description: `Les ${items.length} élément(s) de cette corbeille seront supprimés définitivement. Cette action est irréversible.`,
      confirmLabel: "Vider à jamais",
      variant: "destructive",
    });
    if (!confirmed) return;
    setBusy(true);
    try {
      await trashService.empty(workspaceId);
      await refresh();
      notifySuccess("Corbeille vidée définitivement");
    } catch (error) {
      notifyError("La corbeille n’a pas été vidée", errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return <div className="space-y-6">
    <PageHeader eyebrow="Conservation et sécurité" title="Corbeille" description="Les suppressions de toutes les interfaces administratives passent ici avant leur effacement définitif." actions={canDestroy && items.length ? <Button variant="destructive" onClick={() => void emptyTrash()} disabled={busy}><Trash2 />Vider la corbeille</Button> : undefined} />

    <div className="grid gap-4 sm:grid-cols-3">
      <Summary label="Éléments supprimés" value={String(items.length)} icon={Trash2} />
      <Summary label="Sélection actuelle" value={String(selected.size)} icon={Boxes} />
      <Summary label="Protection" value="Restaurable" icon={ShieldAlert} />
    </div>

    {items.length ? <Card className="overflow-hidden">
      <div className="flex flex-col gap-3 border-b bg-muted/35 p-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex items-center gap-3 text-sm font-medium"><Checkbox checked={selected.size === items.length} onCheckedChange={toggleAll} aria-label="Sélectionner tous les éléments" />Sélectionner tout</label>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" disabled={!selected.size || busy || !canRestore} onClick={() => void restoreSelection()}><RotateCcw />Restaurer la sélection</Button>
          <Button variant="destructive" size="sm" disabled={!selected.size || busy || !canDestroy} onClick={() => void destroySelection()}><Trash2 />Supprimer à jamais</Button>
        </div>
      </div>
      <CardContent className="divide-y p-0">
        {items.map((item) => <article key={item.id} className="flex gap-4 p-4 transition-colors hover:bg-muted/25 sm:p-5">
          <Checkbox checked={selected.has(item.id)} onCheckedChange={() => toggle(item.id)} aria-label={`Sélectionner ${item.label}`} className="mt-1" />
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-destructive/10 text-destructive"><Trash2 className="size-5" /></span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-2"><div><h2 className="font-semibold">{item.label}</h2><p className="mt-1 text-xs text-muted-foreground">{item.workspaceName}</p></div><Badge variant="outline">{item.itemType === "weekly-treasure" ? "Trésor de la semaine" : item.itemType === "contribution" ? "Contribution" : item.originalDomain ?? "Élément administratif"}</Badge></div>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground"><span className="inline-flex items-center gap-1.5"><CalendarDays className="size-3.5" />Supprimé le {formatDateTime(item.deletedAt)}</span><span className="inline-flex items-center gap-1.5"><UserRound className="size-3.5" />Par {item.deletedByName}</span></div>
          </div>
        </article>)}
      </CardContent>
    </Card> : loading ? <p className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">Chargement de la corbeille…</p> : <EmptyState icon={ArchiveRestore} title="La corbeille est vide" description="Les éléments supprimés depuis les interfaces HERITIA apparaîtront ici et pourront être restaurés par sélection." />}
  </div>;
}

function Summary({ label, value, icon: Icon }: { label: string; value: string; icon: typeof Trash2 }) {
  return <Card><CardContent className="flex items-center justify-between p-5"><div><p className="text-sm text-muted-foreground">{label}</p><p className="mt-1 text-xl font-semibold">{value}</p></div><span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary"><Icon className="size-5" /></span></CardContent></Card>;
}
