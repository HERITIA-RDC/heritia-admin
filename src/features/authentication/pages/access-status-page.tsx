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
import { getAdminAccessDefinition } from "@/features/authentication/admin-access-catalog";
import {
  adminAccessService,
  type ApplicantNotification,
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

const decisionLabels: Record<string, string> = {
  APPROVE: "Validation",
  REQUEST_REVISION: "Corrections demandées",
  REJECT: "Refus",
  SUSPEND: "Examen suspendu",
};

export function AccessStatusPage() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();
  const [application, setApplication] = useState<CurrentApplication | null>(null);
  const [loading, setLoading] = useState(isApiAuthenticationEnabled());
  const [error, setError] = useState("");
  const [notifications, setNotifications] = useState<readonly ApplicantNotification[]>([]);
  const [uploadingDocumentId, setUploadingDocumentId] = useState<string | null>(null);

  async function loadNotifications() {
    setNotifications(await adminAccessService.listApplicantNotifications());
  }

  async function replaceDocument(documentId: string, file: File | undefined) {
    if (!file) return;
    setUploadingDocumentId(documentId);
    setError("");
    try {
      await adminAccessService.replaceDocument(documentId, file);
      await load();
      await loadNotifications();
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Impossible de remplacer la pièce.");
    } finally {
      setUploadingDocumentId(null);
    }
  }

  async function load() {
    if (!isApiAuthenticationEnabled()) return;
    setLoading(true);
    setError("");
    try {
      setApplication(await adminAccessService.getCurrentApplication());
      await loadNotifications();
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Impossible de charger le dossier.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!isApiAuthenticationEnabled()) return;
    let active = true;
    const refresh = async () => {
      try {
        const current = await adminAccessService.getCurrentApplication();
        if (active) setApplication(current);
        const items = await adminAccessService.listApplicantNotifications();
        if (active) { setNotifications(items); setError(""); }
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Impossible de charger le dossier.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void refresh();
    const interval = window.setInterval(() => { void refresh(); }, 15_000);
    return () => { active = false; window.clearInterval(interval); };
  }, []);

  useEffect(() => {
    if (application?.status !== "ACTIVE") return;
    const timer = window.setTimeout(() => {
      logout();
      navigate("/login", { replace: true });
    }, 5_000);
    return () => window.clearTimeout(timer);
  }, [application?.status, logout, navigate]);

  if (!session) return <Navigate to="/login" replace />;
  if (isAccountActive(session.user.accountStatus)) {
    return <Navigate to={getWorkspaceHome(session.user.memberships[0].workspace)} replace />;
  }

  if (application?.status === "ACTIVE") {
    return (
      <main className="min-h-screen bg-muted/30 px-4 py-8 sm:px-6 lg:py-12">
        <section className="mx-auto max-w-4xl rounded-2xl border bg-card p-6 sm:p-8">
          <CheckCircle2 className="size-8 text-success" aria-hidden="true" />
          <h1 className="mt-4 text-2xl font-semibold">Votre compte HERITIA est activé</h1>
          <p className="mt-2 text-sm text-muted-foreground">Les validations requises sont terminées. Vous allez être redirigé vers la connexion pour accéder à votre espace.</p>
          <p className="mt-3 text-sm">Dossier {application.id}</p>
          <Button className="mt-6" onClick={() => { logout(); navigate("/login", { replace: true }); }}>Se connecter</Button>
        </section>
      </main>
    );
  }

  const currentStatus = application?.status ?? session.user.accountStatus;
  const content = statusContent[currentStatus as keyof typeof statusContent]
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
                {currentStatus === "REVISION_REQUIRED" || currentStatus === "SUSPENDED"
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
            <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-muted-foreground">Demandeur</dt><dd className="font-medium">{application.applicantName}</dd></div>
              <div><dt className="text-muted-foreground">Catégorie</dt><dd className="font-medium">{getAdminAccessDefinition(application.accessType)?.label ?? application.accessType}</dd></div>
              <div><dt className="text-muted-foreground">Date de soumission</dt><dd className="font-medium">{new Date(application.submittedAt).toLocaleString("fr-CD")}</dd></div>
              {application.organizationName ? <div><dt className="text-muted-foreground">Institution</dt><dd className="font-medium">{application.organizationName}</dd></div> : null}
              {application.applicantEmail ? <div><dt className="text-muted-foreground">Adresse e-mail</dt><dd className="font-medium">{application.applicantEmail}</dd></div> : null}
              {application.phone ? <div><dt className="text-muted-foreground">Téléphone</dt><dd className="font-medium">{application.phone}</dd></div> : null}
              {application.specialization ? <div><dt className="text-muted-foreground">Spécialité</dt><dd className="font-medium">{application.specialization}</dd></div> : null}
              {application.currentRole ? <div><dt className="text-muted-foreground">Fonction</dt><dd className="font-medium">{application.currentRole}</dd></div> : null}
              {application.city ? <div><dt className="text-muted-foreground">Ville</dt><dd className="font-medium">{application.city}</dd></div> : null}
              {application.country ? <div><dt className="text-muted-foreground">Pays</dt><dd className="font-medium">{application.country}</dd></div> : null}
              {application.address ? <div><dt className="text-muted-foreground">Adresse</dt><dd className="font-medium">{application.address}</dd></div> : null}
            </dl>
            {application.reviewNote ? (
              <div className="mt-5 rounded-xl border border-warning/25 bg-warning/5 p-4">
                <p className="text-sm font-semibold">Observation de l'équipe HERITIA</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{application.reviewNote}</p>
              </div>
            ) : null}
            <div className="mt-5 space-y-2">
              {application.documents.map((document) => (
                <div key={document.id} className="rounded-xl border p-3">
                  <div className="flex items-center justify-between gap-3">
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
                  {document.reviewNote ? <p className="mt-2 text-sm">{document.reviewNote}</p> : null}
                  {document.downloadUrl ? <a className="mt-2 inline-block text-sm text-primary underline" href={document.downloadUrl} target="_blank" rel="noreferrer">Consulter la pièce</a> : null}
                  {document.status === "REPLACEMENT_REQUIRED" || document.status === "REJECTED" ? (
                    <label className="mt-3 block text-sm font-medium">
                      {uploadingDocumentId === document.id ? "Envoi en cours…" : "Remplacer la pièce"}
                      <input className="mt-2 block w-full text-sm" type="file" accept=".pdf,.png,.jpg,.jpeg,.webp" disabled={uploadingDocumentId !== null} onChange={(event) => { void replaceDocument(document.id, event.target.files?.[0]); }} />
                    </label>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {application?.decisionHistory?.length ? (
          <section className="mt-6 rounded-2xl border bg-card p-6">
            <h2 className="font-semibold">Historique des décisions</h2>
            <div className="mt-4 space-y-3">
              {application.decisionHistory.map((decision, index) => (
                <div key={`${decision.decidedAt}-${index}`} className="rounded-xl border p-3 text-sm">
                  <p className="font-medium">{decisionLabels[decision.type] ?? decision.type}</p>
                  <p className="mt-1 text-muted-foreground">{decision.reviewerName} · {new Date(decision.decidedAt).toLocaleString("fr-CD")}</p>
                  {decision.note ? <p className="mt-2">{decision.note}</p> : null}
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {notifications.length ? (
          <section className="mt-6 rounded-2xl border bg-card p-6">
            <h2 className="font-semibold">Notifications de votre demande</h2>
            <div className="mt-4 space-y-3">
              {notifications.map((notification) => (
                <div key={notification.id} className="rounded-xl border p-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium">{notification.action}</p>
                    <span className="text-xs text-muted-foreground">{new Date(notification.createdAt).toLocaleString("fr-CD")}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{notification.detail}</p>
                  {!notification.read ? <Button type="button" variant="ghost" size="sm" className="mt-2" onClick={() => { void adminAccessService.markApplicantNotificationRead(notification.id).then(() => loadNotifications()).catch((markError: unknown) => setError(markError instanceof Error ? markError.message : "Impossible de marquer la notification comme lue.")); }}>Marquer comme lu</Button> : null}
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
