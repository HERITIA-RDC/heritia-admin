import {
  CheckCircle2,
  Clock3,
  FileCheck2,
  LogOut,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { getWorkspaceHome } from "@/app/router/workspace-routing";
import {
  adminAccessService,
  type CurrentApplication,
} from "@/features/authentication/admin-access.service";
import {
  isAccountActive,
  isApiAuthenticationEnabled,
} from "@/features/authentication/auth.service";
import { useAuth } from "@/features/authentication/use-auth";
import { ErrorState } from "@/shared/components/feedback/error-state";
import { Loader } from "@/shared/components/feedback/loader";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";

const statusContent = {
  PENDING_EMAIL_VERIFICATION: {
    label: "Adresse e-mail à vérifier",
    description: "Vérifiez l'adresse associée au compte avant le début de l'examen.",
  },
  PENDING_VERIFICATION: {
    label: "Vérification en attente",
    description: "Votre identité et vos justificatifs attendent une première vérification.",
  },
  PENDING_APPROVAL: {
    label: "Approbation en attente",
    description: "Le dossier est transmis aux administrateurs HERITIA autorisés.",
  },
  UNDER_REVIEW: {
    label: "Dossier en cours d'examen",
    description: "Les informations et documents sont actuellement contrôlés.",
  },
  REVISION_REQUIRED: {
    label: "Corrections demandées",
    description: "Des éléments doivent être corrigés avant la reprise de l'examen.",
  },
  REJECTED: {
    label: "Demande rejetée",
    description: "La demande ne répond pas actuellement aux conditions d'accès.",
  },
  SUSPENDED: {
    label: "Compte suspendu",
    description: "L'accès est interrompu pendant un examen complémentaire.",
  },
} as const;

const documentStatusLabels = {
  MISSING: "Manquant",
  UPLOADED: "Téléversé",
  UNDER_REVIEW: "En examen",
  APPROVED: "Approuvé",
  REJECTED: "Rejeté",
  REPLACEMENT_REQUIRED: "À remplacer",
} as const;

export function AccessStatusPage() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();
  const [application, setApplication] = useState<CurrentApplication | null>(null);
  const [loading, setLoading] = useState(isApiAuthenticationEnabled());
  const [error, setError] = useState("");

  async function load() {
    if (!isApiAuthenticationEnabled()) return;
    setLoading(true);
    setError("");
    try {
      setApplication(await adminAccessService.getCurrentApplication());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Impossible de charger le dossier.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!isApiAuthenticationEnabled()) return;
    let cancelled = false;
    void adminAccessService.getCurrentApplication()
      .then((result) => {
        if (!cancelled) setApplication(result);
      })
      .catch((loadError: unknown) => {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Impossible de charger le dossier.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!session) return <Navigate to="/login" replace />;
  if (isAccountActive(session.user.accountStatus)) {
    return <Navigate to={getWorkspaceHome(session.user.memberships[0].workspace)} replace />;
  }

  const content = statusContent[session.user.accountStatus as keyof typeof statusContent]
    ?? statusContent.PENDING_APPROVAL;
  const approvals = application?.approvals.length ?? 0;
  const requiredApprovals = application?.requiredApprovals ?? 2;

  return (
    <main className="min-h-screen bg-muted/30 px-4 py-8 sm:px-6 lg:py-12">
      <div className="mx-auto max-w-4xl">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">HERITIA Administration</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-0.035em]">Suivi de votre demande</h1>
            <p className="mt-2 text-sm text-muted-foreground">{session.user.administrativeIdentifier}</p>
          </div>
          <Button variant="outline" onClick={() => { logout(); navigate("/login", { replace: true }); }}>
            <LogOut /> Se déconnecter
          </Button>
        </header>

        <section className="mt-8 rounded-2xl border bg-card p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-warning/10 text-warning">
                {session.user.accountStatus === "REVISION_REQUIRED" || session.user.accountStatus === "SUSPENDED"
                  ? <ShieldAlert className="size-5" />
                  : <Clock3 className="size-5" />}
              </span>
              <div>
                <h2 className="text-xl font-semibold">{content.label}</h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{content.description}</p>
              </div>
            </div>
            <Badge variant="warning">Accès verrouillé</Badge>
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            <ProgressItem icon={CheckCircle2} label="Demande soumise" complete />
            <ProgressItem icon={FileCheck2} label={`Validations ${approvals}/${requiredApprovals}`} complete={approvals >= requiredApprovals} />
            <ProgressItem icon={CheckCircle2} label="Activation du compte" complete={false} />
          </div>
        </section>

        {loading ? <Loader className="mt-6 rounded-2xl border bg-card" label="Chargement du dossier" /> : null}
        {error ? <ErrorState className="mt-6" description={error} onRetry={() => void load()} /> : null}

        {application ? (
          <section className="mt-6 rounded-2xl border bg-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">Dossier {application.id}</h2>
                <p className="mt-1 text-xs text-muted-foreground">Mis à jour le {new Date(application.updatedAt).toLocaleDateString("fr-CD")}</p>
              </div>
              <Badge variant="outline">{application.status}</Badge>
            </div>
            {application.reviewNote ? (
              <div className="mt-5 rounded-xl border border-warning/25 bg-warning/5 p-4">
                <p className="text-sm font-semibold">Observation de l'équipe HERITIA</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{application.reviewNote}</p>
              </div>
            ) : null}
            <div className="mt-5 space-y-2">
              {application.documents.map((document) => (
                <div key={document.id} className="flex items-center justify-between gap-3 rounded-xl border p-3">
                  <span className="truncate text-sm font-medium">{document.name}</span>
                  <Badge variant={document.status === "APPROVED"
                    ? "success"
                    : document.status === "REJECTED" || document.status === "REPLACEMENT_REQUIRED" || document.status === "MISSING"
                      ? "destructive"
                      : "warning"}
                  >
                    {documentStatusLabels[document.status]}
                  </Badge>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <section className="mt-6 rounded-2xl border bg-card p-6">
          <h2 className="font-semibold">Accès autorisé pendant l'attente</h2>
          <ul className="mt-3 grid gap-2 text-sm leading-6 text-muted-foreground sm:grid-cols-2">
            <li>• Suivi du statut de la demande</li>
            <li>• Consultation des justificatifs soumis</li>
            <li>• Réponse aux demandes de correction</li>
            <li>• Sécurité et déconnexion du compte</li>
          </ul>
          <Button type="button" variant="outline" className="mt-5" onClick={() => void load()} disabled={!isApiAuthenticationEnabled() || loading}>
            <RefreshCw /> Actualiser le statut
          </Button>
        </section>
      </div>
    </main>
  );
}

function ProgressItem({ icon: Icon, label, complete }: { icon: typeof CheckCircle2; label: string; complete: boolean }) {
  return (
    <div className={`flex items-center gap-3 rounded-xl border p-4 ${complete ? "border-success/20 bg-success/5" : "bg-muted/25"}`}>
      <Icon className={`size-5 shrink-0 ${complete ? "text-success" : "text-muted-foreground"}`} aria-hidden="true" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
