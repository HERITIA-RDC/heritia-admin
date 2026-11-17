import {
  Bell,
  BookOpen,
  Building2,
  CalendarRange,
  CheckCheck,
  Eye,
  FileCheck2,
  FileText,
  Filter,
  Flag,
  Landmark,
  Map,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Trees,
  Users,
} from "lucide-react";
import { type FormEvent, useEffect, useMemo, useState } from "react";
import { PermissionGate } from "@/features/access-control/permission-gate";
import { usePermission } from "@/features/access-control/use-permission";
import {
  type FeatureDomain,
  type ResourceRecord,
  resourceDefinitions,
} from "@/features/dashboard/resource-definitions";
import { resourceService } from "@/services/resources/resource.service";
import { EmptyState, SearchEmptyState } from "@/shared/components/feedback/empty-state";
import { ErrorState } from "@/shared/components/feedback/error-state";
import { Loader } from "@/shared/components/feedback/loader";
import { notifyError, notifyInfo, notifySuccess } from "@/shared/components/feedback/notifications";
import { StatusBadge, type ContentStatus } from "@/shared/components/feedback/status-badge";
import { ConfirmDialog } from "@/shared/components/overlays/confirm-dialog";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { Textarea } from "@/shared/components/ui/textarea";
import { cn } from "@/shared/utils/cn";

const iconByDomain = {
  users: Users,
  institutions: Building2,
  verification: FileCheck2,
  articles: FileText,
  museum: Landmark,
  parks: Trees,
  explorer: Map,
  chronology: CalendarRange,
  expeditions: BookOpen,
  communities: Users,
  moderation: Flag,
  notifications: Bell,
  audit: ShieldCheck,
  settings: Settings,
} as const;

const workflowNext: Partial<Record<ContentStatus, ContentStatus>> = {
  draft: "submitted",
  submitted: "under_review",
  under_review: "approved",
  approved: "published",
  pending: "under_review",
};

export function FeatureManagementPage({ domain }: { domain: FeatureDomain }) {
  const definition = resourceDefinitions[domain];
  const [records, setRecords] = useState(() => resourceService.list(domain));
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<ResourceRecord | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<ResourceRecord | null>(null);
  const canCreate = usePermission(definition.createPermission ?? definition.permission);
  const Icon = iconByDomain[domain];

  useEffect(() => {
    let cancelled = false;
    const refreshView = () => setRecords(resourceService.list(domain));
    window.addEventListener("heritia:resources-updated", refreshView);
    void resourceService.refresh(domain)
      .catch((caught: unknown) => {
        if (!cancelled) {
          setError(caught instanceof Error
            ? caught.message
            : "Les données n’ont pas pu être chargées.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
      window.removeEventListener("heritia:resources-updated", refreshView);
    };
  }, [domain, retryToken]);

  const filteredRecords = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("fr");
    return records.filter((item) => {
      const matchesCategory = category === "all" || item.category === category;
      const content = `${item.title} ${item.subtitle} ${item.owner}`.toLocaleLowerCase("fr");
      return matchesCategory && content.includes(normalizedQuery);
    });
  }, [category, query, records]);

  function retry() {
    setLoading(true);
    setError(null);
    setRetryToken((value) => value + 1);
  }

  async function createRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await resourceService.create(domain, {
        title: String(form.get("title") ?? "").trim(),
        category: String(form.get("category") ?? definition.categories[0]),
        detail: String(form.get("detail") ?? "").trim(),
      });
      setCreateOpen(false);
      notifySuccess(`${definition.singular} créé`, "Le brouillon a été enregistré.");
    } catch (caught) {
      notifyError("La création n’a pas été enregistrée", caught instanceof Error ? caught.message : undefined);
    }
  }

  async function advanceWorkflow(item: ResourceRecord) {
    const nextStatus = workflowNext[item.status];
    if (!nextStatus) {
      notifyInfo("Aucune transition suivante", "Ce statut exige une décision dédiée.");
      return;
    }
    try {
      await resourceService.updateStatus(domain, item.id, nextStatus);
      notifySuccess("Circuit de validation mis à jour");
    } catch (caught) {
      notifyError("La transition n’a pas été enregistrée", caught instanceof Error ? caught.message : undefined);
    }
  }

  async function archiveRecord() {
    if (!archiveTarget) return;
    try {
      await resourceService.updateStatus(domain, archiveTarget.id, "archived", true);
      setArchiveTarget(null);
      notifySuccess("Élément archivé");
    } catch (caught) {
      notifyError("L’archivage n’a pas été enregistré", caught instanceof Error ? caught.message : undefined);
    }
  }

  if (loading) return <Loader variant="page" label={`Chargement : ${definition.title}`} />;
  if (error) {
    return <div className="space-y-7"><PageHeader eyebrow={definition.eyebrow} title={definition.title} description={definition.description} /><ErrorState description={error} onRetry={retry} /></div>;
  }

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow={definition.eyebrow}
        title={definition.title}
        description={definition.description}
        actions={<PermissionGate permission={definition.createPermission ?? definition.permission}><Button onClick={() => setCreateOpen(true)}><Plus />{definition.primaryAction}</Button></PermissionGate>}
      />

      <section aria-label={`Synthèse : ${definition.title}`} className="grid gap-3 sm:grid-cols-3">
        <SummaryCard label="Total" value={String(records.length)} icon={Icon} />
        <SummaryCard label="À traiter" value={String(records.filter(({ status }) => ["pending", "submitted", "under_review"].includes(status)).length)} icon={FileCheck2} />
        <SummaryCard label="Validés ou publiés" value={String(records.filter(({ status }) => ["approved", "published", "verified"].includes(status)).length)} icon={CheckCheck} />
      </section>

      <Card><CardContent className="p-4"><div className="flex flex-col gap-3 lg:flex-row lg:items-center"><div className="relative flex-1"><Search aria-hidden="true" className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={query} onChange={(event) => setQuery(event.target.value)} className="pl-9 shadow-none" placeholder={`Rechercher dans ${definition.title.toLocaleLowerCase("fr")}…`} aria-label={`Rechercher dans ${definition.title}`} /></div><Select value={category} onValueChange={setCategory}><SelectTrigger className="w-full shadow-none sm:w-64" aria-label="Filtrer par catégorie"><Filter aria-hidden="true" /><SelectValue placeholder="Toutes les catégories" /></SelectTrigger><SelectContent><SelectItem value="all">Toutes les catégories</SelectItem>{definition.categories.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select></div></CardContent></Card>

      {filteredRecords.length === 0 ? records.length === 0 ? (
        <EmptyState icon={Icon} title={`Aucun élément « ${definition.singular} »`} description="Aucune donnée n’a encore été enregistrée dans cet espace." action={canCreate ? <Button onClick={() => setCreateOpen(true)}><Plus />{definition.primaryAction}</Button> : undefined} />
      ) : <SearchEmptyState /> : (
        <ResourceList records={filteredRecords} canEdit={canCreate} onView={setSelectedRecord} onAdvance={advanceWorkflow} onArchive={setArchiveTarget} />
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}><DialogContent><DialogHeader><DialogTitle>{definition.primaryAction}</DialogTitle><DialogDescription>Le nouvel élément sera enregistré par le service HERITIA.</DialogDescription></DialogHeader><form onSubmit={createRecord} className="mt-5 space-y-4"><Field label="Titre" id={`${domain}-title`}><Input id={`${domain}-title`} name="title" required autoFocus /></Field><Field label="Catégorie" id={`${domain}-category`}><select id={`${domain}-category`} name="category" className={cn("h-10 w-full rounded-lg border border-input bg-card px-3 text-sm", "focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/15")}>{definition.categories.map((item) => <option key={item}>{item}</option>)}</select></Field><Field label="Description" id={`${domain}-detail`}><Textarea id={`${domain}-detail`} name="detail" /></Field><DialogFooter><Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Annuler</Button><Button type="submit">Créer le brouillon</Button></DialogFooter></form></DialogContent></Dialog>

      <Dialog open={Boolean(selectedRecord)} onOpenChange={(open) => !open && setSelectedRecord(null)}><DialogContent>{selectedRecord ? <><DialogHeader><DialogTitle>{selectedRecord.title}</DialogTitle><DialogDescription>{selectedRecord.subtitle}</DialogDescription></DialogHeader><dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2"><Detail label="Catégorie" value={selectedRecord.category} /><Detail label="Responsable" value={selectedRecord.owner} /><Detail label="Mise à jour" value={selectedRecord.updatedAt} /><div><dt className="text-muted-foreground">Statut</dt><dd className="mt-1"><StatusBadge status={selectedRecord.status} /></dd></div></dl><div className="mt-5 rounded-xl bg-muted p-4 text-sm leading-6">{selectedRecord.detail}</div></> : null}</DialogContent></Dialog>

      <ConfirmDialog open={Boolean(archiveTarget)} onOpenChange={(open) => !open && setArchiveTarget(null)} title={`Archiver « ${archiveTarget?.title ?? "cet élément"} » ?`} description="L’élément restera traçable et pourra être restauré selon les règles du service." confirmLabel="Archiver" variant="destructive" onConfirm={() => void archiveRecord()} />
    </div>
  );
}

function SummaryCard({ label, value, icon: Icon }: { label: string; value: string; icon: typeof Users }) {
  return <Card><CardContent className="flex items-center justify-between p-4"><div><p className="text-xs font-medium text-muted-foreground">{label}</p><p className="mt-1 text-2xl font-semibold">{value}</p></div><span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary"><Icon className="size-5" aria-hidden="true" /></span></CardContent></Card>;
}

function ResourceList({ records, canEdit, onView, onAdvance, onArchive }: { records: readonly ResourceRecord[]; canEdit: boolean; onView: (item: ResourceRecord) => void; onAdvance: (item: ResourceRecord) => void; onArchive: (item: ResourceRecord) => void }) {
  return <Card className="overflow-hidden"><div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[780px] border-collapse text-left text-sm"><thead className="border-b bg-muted/60 text-xs text-muted-foreground"><tr><th className="px-5 py-3 font-semibold">Élément</th><th className="px-5 py-3 font-semibold">Catégorie</th><th className="px-5 py-3 font-semibold">Responsable</th><th className="px-5 py-3 font-semibold">Statut</th><th className="px-5 py-3 font-semibold">Mise à jour</th><th className="px-5 py-3 text-right font-semibold">Actions</th></tr></thead><tbody className="divide-y">{records.map((item) => <tr key={item.id} className="hover:bg-muted/35"><td className="px-5 py-4"><button className="text-left font-semibold hover:text-primary" onClick={() => onView(item)}>{item.title}</button><p className="mt-1 text-xs text-muted-foreground">{item.subtitle}</p></td><td className="px-5 py-4">{item.category}</td><td className="px-5 py-4">{item.owner}</td><td className="px-5 py-4"><StatusBadge status={item.status} /></td><td className="px-5 py-4 text-muted-foreground">{item.updatedAt}</td><td className="px-5 py-4"><div className="flex justify-end gap-1"><Button variant="ghost" size="icon" aria-label={`Voir ${item.title}`} onClick={() => onView(item)}><Eye /></Button>{canEdit ? <ActionsMenu item={item} onAdvance={onAdvance} onArchive={onArchive} /> : null}</div></td></tr>)}</tbody></table></div><div className="space-y-3 p-3 md:hidden">{records.map((item) => <article key={item.id} className="rounded-xl border p-4"><div className="flex items-start justify-between gap-3"><div><button className="text-left font-semibold" onClick={() => onView(item)}>{item.title}</button><p className="mt-1 text-xs text-muted-foreground">{item.category} · {item.owner}</p></div><StatusBadge status={item.status} /></div><p className="mt-3 text-sm text-muted-foreground">{item.subtitle}</p><div className="mt-4 flex justify-end gap-2"><Button variant="outline" size="sm" onClick={() => onView(item)}>Voir</Button>{canEdit ? <ActionsMenu item={item} onAdvance={onAdvance} onArchive={onArchive} /> : null}</div></article>)}</div></Card>;
}

function ActionsMenu({ item, onAdvance, onArchive }: { item: ResourceRecord; onAdvance: (item: ResourceRecord) => void; onArchive: (item: ResourceRecord) => void }) {
  return <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label={`Actions pour ${item.title}`}><MoreHorizontal /></Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuItem onClick={() => onAdvance(item)}>Faire avancer le statut</DropdownMenuItem><DropdownMenuItem onClick={() => onArchive(item)}>Archiver</DropdownMenuItem></DropdownMenuContent></DropdownMenu>;
}

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label htmlFor={id}>{label}</Label>{children}</div>;
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-muted-foreground">{label}</dt><dd className="mt-1 font-medium">{value}</dd></div>;
}
