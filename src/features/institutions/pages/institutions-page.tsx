import {
  ArrowRight,
  Building2,
  Clock3,
  Compass,
  FileCheck2,
  FileText,
  MapPin,
  Search,
  UserRound,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/features/authentication/use-auth";
import { findInstitutionAdministrator } from "@/features/institutions/institution-administrator";
import type { InstitutionStatus } from "@/features/institutions/types";
import { institutionService } from "@/services/institutions/institution.service";
import { userService } from "@/services/users/user.service";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Badge } from "@/shared/components/ui/badge";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { normalizeSearchText } from "@/shared/utils/normalize-search-text";

const typeLabels = {
  SCHOOL: "École",
  UNIVERSITY: "Université",
  MUSEUM: "Musée",
  NATIONAL_PARK: "Parc national",
  COMMUNITY: "Communauté",
} as const;

const statusLabels: Record<InstitutionStatus, string> = {
  PENDING: "En attente",
  VERIFIED: "Vérifiée",
  REVISION_REQUIRED: "Révision demandée",
  SUSPENDED: "Suspendue",
};

export function InstitutionsPage() {
  const { session, activeMembership } = useAuth();
  const navigate = useNavigate();
  const [institutions, setInstitutions] = useState(institutionService.list());
  const [users, setUsers] = useState(userService.list());
  const [query, setQuery] = useState("");
  const [type, setType] = useState("ALL");
  const [status, setStatus] = useState("ALL");

  useEffect(() => {
    const refreshInstitutions = () => {
      setInstitutions(institutionService.list());
    };
    const refreshUsers = () => setUsers(userService.list());
    window.addEventListener("heritia:institutions-updated", refreshInstitutions);
    window.addEventListener("heritia:users-updated", refreshUsers);
    return () => {
      window.removeEventListener("heritia:institutions-updated", refreshInstitutions);
      window.removeEventListener("heritia:users-updated", refreshUsers);
    };
  }, []);

  if (!session || !activeMembership) return null;
  const isPlatform = activeMembership.workspace.type === "HERITIA";
  const scoped = isPlatform
    ? institutions
    : institutions.filter((item) => item.id === activeMembership.workspace.id);
  const needle = normalizeSearchText(query);
  const filtered = scoped.filter((item) => normalizeSearchText(
    `${item.name} ${item.address} ${item.registrationNumber} ${findInstitutionAdministrator(item, users)?.name ?? ""}`,
  ).includes(needle)
    && (type === "ALL" || item.type === type)
    && (status === "ALL" || item.status === status));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={isPlatform ? "Institutions enregistrées" : "Profil institutionnel"}
        title={isPlatform ? "Institutions" : activeMembership.workspace.name}
        description={isPlatform
          ? "Les institutions proviennent de l’inscription HERITIA Web. Elles peuvent être examinées, vérifiées ou suspendues ici, mais jamais créées manuellement."
          : "Consultez les informations publiques et l’état de vérification de l’institution."}
      />

      <section className="grid gap-3 sm:grid-cols-3">
        <Summary
          label="Institutions visibles"
          value={String(scoped.length)}
          icon={Building2}
        />
        <Summary
          label="Vérifiées"
          value={String(scoped.filter((item) => item.status === "VERIFIED").length)}
          icon={FileCheck2}
        />
        <Summary
          label="Membres associés"
          value={String(scoped.reduce((sum, item) => sum + item.members, 0))}
          icon={Users}
        />
      </section>

      {isPlatform ? (
        <Card>
          <CardContent className="grid gap-3 p-4 lg:grid-cols-[1fr_200px_220px]">
            <div className="relative">
              <Search
                className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                className="pl-9"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Nom, adresse ou numéro d’enregistrement…"
                aria-label="Rechercher une institution"
              />
            </div>
            <select
              value={type}
              onChange={(event) => setType(event.target.value)}
              className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
              aria-label="Filtrer par type"
            >
              <option value="ALL">Tous les types</option>
              {Object.entries(typeLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
              aria-label="Filtrer par statut"
            >
              <option value="ALL">Tous les statuts</option>
              {Object.entries(statusLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </CardContent>
        </Card>
      ) : null}

      {filtered.length ? (
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {filtered.map((item) => (
            <Card key={item.id} className="group overflow-hidden transition-colors hover:border-primary/35">
              <button type="button" className="w-full text-left focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/25" onClick={() => navigate(item.id)} aria-label={`Ouvrir la fiche de ${item.name}`}>
                <div className="flex items-center gap-4 border-b bg-petrol-soft/65 p-5">
                  <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-info/15 bg-card text-petrol"><Building2 className="size-5" /></span>
                  <div className="min-w-0 flex-1"><p className="text-xs font-semibold tracking-wide text-petrol uppercase">{typeLabels[item.type]}</p><h2 className="mt-1 line-clamp-2 font-semibold leading-5">{item.name}</h2></div>
                  <StatusBadge status={item.status} />
                </div>
                <CardContent className="space-y-4 p-5">
                  <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">{item.description}</p>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="size-4 shrink-0 text-primary" /><span className="truncate">{item.address}</span></div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <UserRound className="size-4 shrink-0 text-primary" />
                    <span className="truncate">
                      Administrateur : {findInstitutionAdministrator(item, users)?.name ?? "Non renseigné"}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <MiniStat icon={Users} label="Membres" value={item.members} />
                    <MiniStat icon={FileText} label="Contenus" value={item.contentCount ?? item.contributions} />
                    <MiniStat icon={Compass} label="Expéditions" value={item.expeditionCount ?? 0} />
                    <MiniStat icon={Building2} label="Admins" value={item.admins} />
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t pt-4 text-xs text-muted-foreground"><span className="flex min-w-0 items-center gap-2"><Clock3 className="size-3.5 shrink-0" /><span className="truncate">{item.lastActivityAt ?? "Activité non renseignée"}</span></span><span className="inline-flex shrink-0 items-center gap-1 font-semibold text-primary">Voir la fiche <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" /></span></div>
                </CardContent>
              </button>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Building2}
          title="Aucune institution"
          description="Aucune institution enregistrée ne correspond à ces filtres."
        />
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: InstitutionStatus }) {
  const variant = status === "VERIFIED"
    ? "success"
    : status === "SUSPENDED"
      ? "destructive"
      : "warning";
  return <Badge variant={variant}>{statusLabels[status]}</Badge>;
}

function Summary({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: typeof Building2;
}) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between p-4">
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-semibold">{value}</p>
        </div>
        <span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary">
          <Icon className="size-5" />
        </span>
      </CardContent>
    </Card>
  );
}

function MiniStat({ label, value, icon: Icon }: { label: string; value: number; icon: typeof Users }) {
  return (
    <div className="rounded-xl bg-muted/55 p-3">
      <div className="flex items-center justify-between gap-2"><p className="text-lg font-semibold">{value}</p><Icon className="size-3.5 text-petrol" /></div>
      <p className="mt-1 text-[10px] text-muted-foreground uppercase">{label}</p>
    </div>
  );
}

