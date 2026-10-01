import {
  Archive,
  Bell,
  BookOpen,
  Building2,
  CalendarRange,
  CheckCheck,
  Download,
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
import { useSearchParams } from "react-router-dom";
import { PermissionGate } from "@/features/access-control/permission-gate";
import { usePermission } from "@/features/access-control/use-permission";
import {
  type FeatureDomain,
  type ResourceRecord,
  resourceDefinitions,
} from "@/features/dashboard/resource-definitions";
import { storageService } from "@/services/storage/storage.service";
import { EmptyState, SearchEmptyState } from "@/shared/components/feedback/empty-state";
import { ErrorState } from "@/shared/components/feedback/error-state";
import { Loader } from "@/shared/components/feedback/loader";
import { notifyInfo, notifySuccess } from "@/shared/components/feedback/notifications";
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

const legacyWorkspaceCopy: Readonly<Record<string, string>> = {
  "Deux workspaces actifs · dernière connexion hier": "Deux espaces de travail actifs · dernière connexion hier",
  "Workspace Musée mis à jour": "Espace de travail Musée mis à jour",
  "workspace: heritia-platform · métadonnées simulées": "espace de travail : heritia-platform · métadonnées simulées",
  WORKSPACE_SWITCHED: "CONTEXTE_ACTIF_MODIFIE",
  "Informations du workspace": "Informations de l’espace de travail",
};

function localizeLegacyWorkspaceCopy(record: ResourceRecord): ResourceRecord {
  return {
    ...record,
    title: legacyWorkspaceCopy[record.title] ?? record.title,
    detail: legacyWorkspaceCopy[record.detail] ?? record.detail,
  };
}

export function FeatureManagementPage({ domain }: { domain: FeatureDomain }) {
  const definition = resourceDefinitions[domain];
  const storageKey = `resources:${domain}`;
  const [records, setRecords] = useState<readonly ResourceRecord[]>(() => {
    const storedRecords = storageService.read<readonly ResourceRecord[]>(storageKey);
    return storedRecords?.map(localizeLegacyWorkspaceCopy) ?? definition.records;
  });
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [isReady, setIsReady] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<ResourceRecord | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<ResourceRecord | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const canCreate = usePermission(definition.createPermission ?? definition.permission);
  const Icon = iconByDomain[domain];

  useEffect(() => {
    const timer = window.setTimeout(() => setIsReady(true), 260);
    return () => window.clearTimeout(timer);
  }, []);

  const filteredRecords = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("fr");
    return records.filter((item) => {
      const matchesCategory = category === "all" || item.category === category;
      const content = `${item.title} ${item.subtitle} ${item.owner}`.toLocaleLowerCase("fr");
      return matchesCategory && content.includes(normalizedQuery);
    });
  }, [category, query, records]);

  function persist(nextRecords: readonly ResourceRecord[]) {
    setRecords(nextRecords);
    storageService.write(storageKey, nextRecords);
  }

  function createRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") ?? "").trim();
    const detail = String(form.get("detail") ?? "").trim();
    if (!title) return;

    const nextRecord: ResourceRecord = {
      id: `${domain}-${Date.now()}`,
      title,
      subtitle: "Créé dans l’environnement de démonstration",
      category: String(form.get("category") ?? definition.categories[0]),
      owner: "Vous",
      status: "draft",
      detail: detail || "Informations complémentaires à renseigner.",
      updatedAt: "À l’instant",
    };
    persist([nextRecord, ...records]);
    setCreateOpen(false);
    notifySuccess(`${definition.singular} créé`, "Le brouillon est disponible dans la liste.");
  }

  function advanceWorkflow(item: ResourceRecord) {
    const nextStatus = workflowNext[item.status];
    if (!nextStatus) {
      notifyInfo("Aucune transition supplémentaire", "Ce statut nécessite une décision dédiée.");
      return;
    }
    persist(records.map((recordItem) => recordItem.id === item.id ? {
      ...recordItem,
      status: nextStatus,
      updatedAt: "À l’instant",
    } : recordItem));
    notifySuccess("Workflow mis à jour");
  }

  function resetDemo() {
    persist(definition.records);
    notifySuccess("Données de démonstration restaurées");
  }

  if (!isReady) {
    return <Loader variant="page" label={`Chargement de ${definition.title}`} />;
  }

  if (searchParams.get("demoState") === "error") {
    return (
      <div className="space-y-7">
        <PageHeader
          eyebrow={definition.eyebrow}
          title={definition.title}
          description={definition.description}
        />
        <ErrorState
          description="État de démonstration : le service de données n’a pas répondu."
          onRetry={() => setSearchParams({})}
        />
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow={definition.eyebrow}
        title={definition.title}
        description={definition.description}
        actions={
          <PermissionGate permission={definition.createPermission ?? definition.permission}>
            <Button onClick={() => setCreateOpen(true)}>
              <Plus />
              {definition.primaryAction}
            </Button>
          </PermissionGate>
        }
      />

      <section aria-label={`Résumé de ${definition.title}`} className="grid gap-3 sm:grid-cols-3">
        <SummaryCard label="Total" value={String(records.length)} icon={Icon} />
        <SummaryCard
          label="À traiter"
          value={String(records.filter(({ status }) => ["pending", "submitted", "under_review"].includes(status)).length)}
          icon={FileCheck2}
        />
        <SummaryCard
          label="Validés ou publiés"
          value={String(records.filter(({ status }) => ["approved", "published", "verified"].includes(status)).length)}
          icon={CheckCheck}
        />
      </section>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search aria-hidden="true" className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="pl-9 shadow-none"
                placeholder={`Rechercher dans ${definition.title.toLocaleLowerCase("fr")}…`}
                aria-label={`Rechercher dans ${definition.title}`}
              />
            </div>
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger
                  className={cn(
                    "w-full min-w-0 whitespace-nowrap shadow-none",
                    "sm:w-64 lg:w-60",
                  )}
                  aria-label="Filtrer par catégorie"
                >
                  <Filter aria-hidden="true" />
                  <SelectValue placeholder="Toutes les catégories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les catégories</SelectItem>
                  {definition.categories.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
                </SelectContent>
              </Select>
              <Button className="shadow-none" variant="outline" onClick={resetDemo}>Réinitialiser</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {searchParams.get("demoState") === "empty" ? (
        <EmptyState
          icon={Icon}
          title={`Aucun ${definition.singular}`}
          description="État vide de démonstration. Les nouveaux éléments apparaîtront ici."
          action={<Button onClick={() => setSearchParams({})}>Afficher les données</Button>}
        />
      ) : filteredRecords.length === 0 ? (
        records.length === 0 ? (
          <EmptyState
            icon={Icon}
            title={`Aucun ${definition.singular}`}
            description="Créez un premier élément pour commencer à alimenter cet espace."
            action={canCreate ? <Button onClick={() => setCreateOpen(true)}><Plus />{definition.primaryAction}</Button> : undefined}
          />
        ) : <SearchEmptyState />
      ) : (
        <ResourceList
          records={filteredRecords}
          canEdit={canCreate}
          onView={setSelectedRecord}
          onAdvance={advanceWorkflow}
          onArchive={setArchiveTarget}
        />
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{definition.primaryAction}</DialogTitle>
            <DialogDescription>Cette création reste locale jusqu’à l’intégration de HERITIA API.</DialogDescription>
          </DialogHeader>
          <form onSubmit={createRecord} className="mt-5 space-y-4">
            <div className="space-y-2">
              <Label htmlFor={`${domain}-title`}>Titre</Label>
              <Input id={`${domain}-title`} name="title" required autoFocus />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${domain}-category`}>Catégorie</Label>
              <select
                id={`${domain}-category`}
                name="category"
                className={cn(
                  "h-10 w-full rounded-lg border border-input",
                  "bg-card px-3 text-sm shadow-sm",
                  "focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/15",
                )}
              >
                {definition.categories.map((item) => <option key={item}>{item}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${domain}-detail`}>Description</Label>
              <Textarea id={`${domain}-detail`} name="detail" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Annuler</Button>
              <Button type="submit">Créer le brouillon</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(selectedRecord)} onOpenChange={(open) => !open && setSelectedRecord(null)}>
        <DialogContent>
          {selectedRecord ? (
            <>
              <DialogHeader>
                <DialogTitle>{selectedRecord.title}</DialogTitle>
                <DialogDescription>{selectedRecord.subtitle}</DialogDescription>
              </DialogHeader>
              <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
                <Detail label="Catégorie" value={selectedRecord.category} />
                <Detail label="Responsable" value={selectedRecord.owner} />
                <Detail label="Mise à jour" value={selectedRecord.updatedAt} />
                <div><dt className="text-muted-foreground">Statut</dt><dd className="mt-1"><StatusBadge status={selectedRecord.status} /></dd></div>
              </dl>
              <div className="mt-5 rounded-xl bg-muted p-4 text-sm leading-6">{selectedRecord.detail}</div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onOpenChange={(open) => !open && setArchiveTarget(null)}
        title={`Archiver ${archiveTarget?.title ?? "cet élément"} ?`}
        description="L’élément restera traçable et pourra être restauré. Cette simulation n’appelle pas encore HERITIA API."
        confirmLabel="Archiver"
        variant="destructive"
        onConfirm={() => {
          if (!archiveTarget) return;
          persist(records.map((item) => item.id === archiveTarget.id ? { ...item, status: "archived" as const } : item));
          setArchiveTarget(null);
          notifySuccess("Élément archivé");
        }}
      />
    </div>
  );
}

function SummaryCard({ label, value, icon: Icon }: { label: string; value: string; icon: typeof Users }) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between p-4">
        <div><p className="text-xs font-medium text-muted-foreground">{label}</p><p className="mt-1 text-2xl font-semibold">{value}</p></div>
        <span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary"><Icon className="size-5" aria-hidden="true" /></span>
      </CardContent>
    </Card>
  );
}

function ResourceList({ records, canEdit, onView, onAdvance, onArchive }: {
  records: readonly ResourceRecord[];
  canEdit: boolean;
  onView: (item: ResourceRecord) => void;
  onAdvance: (item: ResourceRecord) => void;
  onArchive: (item: ResourceRecord) => void;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[780px] border-collapse text-left text-sm">
          <thead className="border-b bg-muted/60 text-xs text-muted-foreground">
            <tr>
              <th className="px-5 py-3 font-semibold">Élément</th><th className="px-5 py-3 font-semibold">Catégorie</th>
              <th className="px-5 py-3 font-semibold">Responsable</th><th className="px-5 py-3 font-semibold">Statut</th>
              <th className="px-5 py-3 font-semibold">Mise à jour</th><th className="px-5 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {records.map((item) => (
              <tr key={item.id} className="hover:bg-muted/35">
                <td className="px-5 py-4">
                  <button className="text-left font-semibold hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={() => onView(item)}>{item.title}</button>
                  <p className="mt-1 text-xs text-muted-foreground">{item.subtitle}</p>
                </td>
                <td className="px-5 py-4">{item.category}</td><td className="px-5 py-4">{item.owner}</td>
                <td className="px-5 py-4"><StatusBadge status={item.status} /></td><td className="px-5 py-4 text-muted-foreground">{item.updatedAt}</td>
                <td className="px-5 py-4"><div className="flex justify-end gap-1"><Button variant="ghost" size="icon" aria-label={`Voir ${item.title}`} onClick={() => onView(item)}><Eye /></Button>{canEdit ? <ActionsMenu item={item} onAdvance={onAdvance} onArchive={onArchive} /> : null}</div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="divide-y md:hidden">
        {records.map((item) => (
          <article key={item.id} className="space-y-4 p-4">
            <div className="flex items-start justify-between gap-3"><div><p className="font-semibold">{item.title}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{item.subtitle}</p></div><StatusBadge status={item.status} /></div>
            <dl className="grid grid-cols-2 gap-3 text-xs"><Detail label="Catégorie" value={item.category} /><Detail label="Responsable" value={item.owner} /></dl>
            <div className="flex gap-2"><Button variant="outline" size="sm" className="flex-1" onClick={() => onView(item)}><Eye /> Voir</Button>{canEdit ? <Button size="sm" className="flex-1" onClick={() => onAdvance(item)}>Faire avancer</Button> : null}</div>
          </article>
        ))}
      </div>
    </Card>
  );
}

function ActionsMenu({ item, onAdvance, onArchive }: {
  item: ResourceRecord;
  onAdvance: (item: ResourceRecord) => void;
  onArchive: (item: ResourceRecord) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label={`Actions pour ${item.title}`}><MoreHorizontal /></Button></DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => onAdvance(item)}><CheckCheck /> Faire avancer le workflow</DropdownMenuItem>
        <DropdownMenuItem onClick={() => notifySuccess("Export préparé", "Le téléchargement sera fourni par HERITIA API.")}><Download /> Exporter les métadonnées</DropdownMenuItem>
        <DropdownMenuItem onClick={() => onArchive(item)}><Archive /> Archiver</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-muted-foreground">{label}</dt><dd className="mt-1 font-medium">{value}</dd></div>;
}
