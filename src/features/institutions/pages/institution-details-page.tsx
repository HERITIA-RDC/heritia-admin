import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Compass,
  FileCheck2,
  FileText,
  Globe,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  ShieldAlert,
  UserRound,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@/features/authentication/use-auth";
import { findInstitutionAdministrator } from "@/features/institutions/institution-administrator";
import type { InstitutionStatus, InstitutionType } from "@/features/institutions/types";
import { institutionService } from "@/services/institutions/institution.service";
import { userService } from "@/services/users/user.service";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { notifyError, notifySuccess } from "@/shared/components/feedback/notifications";
import { ConfirmDialog } from "@/shared/components/overlays/confirm-dialog";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";

const typeLabels: Record<InstitutionType, string> = {
  SCHOOL: "École",
  UNIVERSITY: "Université",
  MUSEUM: "Musée",
  NATIONAL_PARK: "Parc national",
  COMMUNITY: "Communauté",
};

const statusLabels: Record<InstitutionStatus, string> = {
  PENDING: "En attente",
  VERIFIED: "Vérifiée",
  REVISION_REQUIRED: "Révision demandée",
  SUSPENDED: "Suspendue",
};

export function InstitutionDetailsPage() {
  const { institutionId } = useParams();
  const navigate = useNavigate();
  const { session, activeMembership } = useAuth();
  const [institution, setInstitution] = useState(() => institutionService.list().find((item) => item.id === institutionId));
  const [users, setUsers] = useState(userService.list());
  const [suspendOpen, setSuspendOpen] = useState(false);

  useEffect(() => {
    const refreshInstitution = () => {
      setInstitution(
        institutionService.list().find((item) => item.id === institutionId),
      );
    };
    const refreshUsers = () => setUsers(userService.list());
    window.addEventListener("heritia:institutions-updated", refreshInstitution);
    window.addEventListener("heritia:users-updated", refreshUsers);
    return () => {
      window.removeEventListener("heritia:institutions-updated", refreshInstitution);
      window.removeEventListener("heritia:users-updated", refreshUsers);
    };
  }, [institutionId]);

  if (!session || !activeMembership) return null;
  if (!institution) {
    return <EmptyState icon={Building2} title="Institution introuvable" description="Cette fiche n’existe pas ou n’est plus disponible dans cet espace." action={<Button onClick={() => navigate(-1)}>Revenir à la liste</Button>} />;
  }

  const isSuperAdmin = activeMembership.permissions.includes("security.manage");
  const administrator = findInstitutionAdministrator(institution, users);

  async function changeStatus(status: InstitutionStatus, justification: string, confirmationHandled = false) {
    if (!institution) return;
    try {
      const updated = await institutionService.updateStatus({
        id: institution.id,
        status,
        actorId: session!.user.id,
        actorName: session!.user.name,
        workspaceId: activeMembership!.workspace.id,
        workspaceName: activeMembership!.workspace.name,
        justification,
      }, confirmationHandled);
      setInstitution(updated);
      notifySuccess("Statut de l’institution mis à jour");
    } catch (error) {
      notifyError("Le statut n'a pas été mis à jour", error instanceof Error ? error.message : undefined);
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b pb-5">
        <Link to=".." relative="path" className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" />Institutions</Link>
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl border border-info/15 bg-petrol-soft text-petrol"><Building2 className="size-6" /></span>
            <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><Badge variant="outline">{typeLabels[institution.type]}</Badge><InstitutionStatusBadge status={institution.status} /></div><h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">{institution.name}</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{institution.description}</p></div>
          </div>
          {isSuperAdmin ? <div className="flex shrink-0 flex-wrap gap-2">{institution.status !== "VERIFIED" ? <Button onClick={() => changeStatus("VERIFIED", "Dossier vérifié par le Super Admin.")}><FileCheck2 />Vérifier</Button> : null}{institution.status !== "REVISION_REQUIRED" ? <Button variant="outline" onClick={() => changeStatus("REVISION_REQUIRED", "Complément documentaire demandé.")}>Demander une révision</Button> : null}{institution.status !== "SUSPENDED" ? <Button variant="destructive" onClick={() => setSuspendOpen(true)}><ShieldAlert />Suspendre</Button> : null}</div> : null}
        </div>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Activité de l’institution">
        <Metric icon={Users} label="Membres" value={institution.members} />
        <Metric icon={FileText} label="Contenus" value={institution.contentCount ?? institution.contributions} />
        <Metric icon={Compass} label="Expéditions" value={institution.expeditionCount ?? 0} />
        <Metric icon={Building2} label="Administrateurs" value={institution.admins} />
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <main className="space-y-5">
          <section className="rounded-2xl border bg-card p-5"><h2 className="text-lg font-semibold">Identité institutionnelle</h2><dl className="mt-5 grid gap-5 sm:grid-cols-2"><Detail icon={UserRound} label="Administrateur responsable" value={administrator?.name ?? "Non renseigné"} /><Detail icon={MapPin} label="Adresse" value={institution.address} /><Detail icon={FileText} label="Numéro d'enregistrement" value={institution.registrationNumber} /><Detail icon={CalendarDays} label="Fondation" value={`${institution.foundedYear} · ${Math.max(0, new Date().getFullYear() - institution.foundedYear)} ans`} /><Detail icon={Building2} label="Boîte postale" value={institution.postalBox ?? "Non renseignée"} /><Detail icon={Mail} label="E-mail public" value={institution.publicEmail} /><Detail icon={Phone} label="Téléphone" value={institution.phone} /><Detail icon={Globe} label="Site web" value={institution.website} /><Detail icon={CalendarDays} label="Dernière activité" value={institution.lastActivityAt ?? "Non renseignée"} /></dl></section>
          <section className="rounded-2xl border bg-card p-5"><div className="flex items-center justify-between gap-3"><div><h2 className="text-lg font-semibold">Documents privés</h2><p className="mt-1 text-sm text-muted-foreground">Les documents restent séparés des informations publiques.</p></div><Badge variant="warning"><LockKeyhole className="size-3" />Accès restreint</Badge></div>{isSuperAdmin ? <div className="mt-5 space-y-2">{institution.legalDocuments.length ? institution.legalDocuments.map((document) => <div key={document.id} className="flex items-center justify-between gap-3 rounded-xl border p-3"><span className="min-w-0 truncate text-sm font-medium">{document.name}</span><Badge variant="outline">{document.status === "VERIFIED" ? "Vérifié" : document.status === "REVISION_REQUIRED" ? "Révision demandée" : "En attente"}</Badge></div>) : <p className="rounded-xl bg-muted/50 p-4 text-sm text-muted-foreground">Aucun document transmis.</p>}</div> : <p className="mt-5 text-sm leading-6 text-muted-foreground">Leur existence et leur statut sont visibles, mais leur contenu n’est pas nécessaire à votre mission.</p>}</section>
        </main>
        <aside className="space-y-4"><section className="rounded-2xl border border-info/20 bg-petrol-soft p-5"><p className="text-xs font-semibold tracking-[0.1em] text-petrol uppercase">Responsabilité</p><h2 className="mt-2 font-semibold">Validation centrale HERITIA</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">L’institution produit et soumet ses données. HERITIA conserve la responsabilité de la validation et de la publication officielle lorsque le circuit l’exige.</p></section><section className="rounded-2xl border bg-card p-5"><h2 className="font-semibold">État du dossier</h2><div className="mt-4"><InstitutionStatusBadge status={institution.status} /></div><p className="mt-4 text-sm leading-6 text-muted-foreground">Toutes les décisions sont conservées dans l’historique d’audit.</p></section></aside>
      </div>

      <ConfirmDialog open={suspendOpen} onOpenChange={setSuspendOpen} title="Suspendre cette institution ?" description="L’accès administratif sera marqué comme suspendu. Cette décision restera visible dans l’historique d’audit." confirmLabel="Suspendre" variant="destructive" onConfirm={async () => { await changeStatus("SUSPENDED", "Suspension confirmée par le Super Admin.", true); setSuspendOpen(false); }} />
    </div>
  );
}

function InstitutionStatusBadge({ status }: { status: InstitutionStatus }) {
  const variant = status === "VERIFIED" ? "success" : status === "SUSPENDED" ? "destructive" : "warning";
  return <Badge variant={variant}>{statusLabels[status]}</Badge>;
}

function Metric({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: number }) {
  return <div className="rounded-xl border bg-card p-4"><div className="flex items-center justify-between gap-3"><p className="text-sm text-muted-foreground">{label}</p><Icon className="size-4 text-petrol" /></div><p className="mt-2 text-2xl font-semibold">{value}</p></div>;
}

function Detail({ icon: Icon, label, value }: { icon: typeof MapPin; label: string; value: string }) {
  return <div className="flex gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-petrol"><Icon className="size-4" /></span><div className="min-w-0"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-1 break-words text-sm font-medium">{value}</dd></div></div>;
}
