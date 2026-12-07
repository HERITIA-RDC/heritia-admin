import {
  CheckCircle2,
  Clock3,
  Download,
  Eye,
  FileCheck2,
  FileWarning,
  PauseCircle,
  RefreshCw,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { getAdminAccessDefinition } from "@/features/authentication/admin-access-catalog";
import {
  adminAccessService,
  type AccessApplicationDocument,
  type AccessApplicationSummary,
  type CurrentApplication,
} from "@/features/authentication/admin-access.service";
import { usePermission } from "@/features/access-control/use-permission";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { ErrorState } from "@/shared/components/feedback/error-state";
import { Loader } from "@/shared/components/feedback/loader";
import { notifyError, notifySuccess } from "@/shared/components/feedback/notifications";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";

type ReviewDecision = "APPROVE" | "REQUEST_REVISION" | "REJECT" | "SUSPEND";
type StatusFilter = "ALL" | "SUBMITTED" | "UNDER_REVIEW" | "REVISION_REQUIRED";

const statusLabels = {
  DRAFT: "Brouillon",
  SUBMITTED: "Soumise",
  UNDER_REVIEW: "En examen",
  REVISION_REQUIRED: "Correction demandée",
  APPROVED: "Approuvée",
  REJECTED: "Rejetée",
  SUSPENDED: "Suspendue",
  ACTIVE: "Active",
} as const;

const documentStatusLabels = {
  MISSING: "Manquant",
  UPLOADED: "Téléversé",
  UNDER_REVIEW: "En examen",
  APPROVED: "Approuvé",
  REJECTED: "Rejeté",
  REPLACEMENT_REQUIRED: "Remplacement demandé",
} as const;

export function VerificationPage() {
  const location = useLocation();
  const requestedApplicationId = new URLSearchParams(location.search).get("applicationId");
  const [openedLink, setOpenedLink] = useState<string | null>(null);
  const canReview = usePermission("verification.review");
  const [applications, setApplications] = useState<readonly AccessApplicationSummary[]>([]);
  const [filter, setFilter] = useState<StatusFilter>("ALL");
  const [selected, setSelected] = useState<CurrentApplication | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [documentInReview, setDocumentInReview] = useState<AccessApplicationDocument | null>(null);
  const [documentNote, setDocumentNote] = useState("");
  const [decision, setDecision] = useState<ReviewDecision | null>(null);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setApplications(await adminAccessService.listApplications());
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Impossible de charger les demandes.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void adminAccessService.listApplications()
      .then((result) => {
        if (!cancelled) setApplications(result);
      })
      .catch((loadError: unknown) => {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Impossible de charger les demandes.",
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

  const visibleApplications = useMemo(
    () => filter === "ALL"
      ? applications
      : applications.filter((application) => application.status === filter),
    [applications, filter],
  );

  // La sélection issue d'un lien est ajustée avant le rendu des enfants.
  const linkedApplication = !loading && requestedApplicationId
    ? applications.find((item) => item.id === requestedApplicationId)
    : undefined;

  if (requestedApplicationId === null && openedLink !== null) {
    setOpenedLink(null);
  } else if (linkedApplication && requestedApplicationId !== openedLink) {
    setOpenedLink(requestedApplicationId);
    setSelected({
      ...linkedApplication,
      documents: linkedApplication.documents ?? [],
    });
    setLoadingDetails(true);
    setDecision(null);
    setNote("");
    setDocumentInReview(null);
    setDocumentNote("");
  }

  function openApplication(application: AccessApplicationSummary) {
    setSelected({
      ...application,
      documents: application.documents ?? [],
    });
    setLoadingDetails(true);
    setDecision(null);
    setNote("");
    setDocumentInReview(null);
    setDocumentNote("");
  }

  function closeApplication() {
    setSelected(null);
    setLoadingDetails(false);
    setDecision(null);
    setNote("");
    setDocumentInReview(null);
    setDocumentNote("");
  }

  const selectedId = selected?.id;

  // L'effet charge uniquement les détails du dossier sélectionné.
  useEffect(() => {
    if (!selectedId || !loadingDetails) return;

    let cancelled = false;

    void adminAccessService.getApplication(selectedId)
      .then((result) => {
        if (cancelled) return;

        setSelected((current) => (
          current?.id === selectedId ? result : current
        ));
      })
      .catch((detailsError: unknown) => {
        if (cancelled) return;

        notifyError(
          "Les pièces n'ont pas pu être chargées",
          detailsError instanceof Error ? detailsError.message : undefined,
        );
      })
      .finally(() => {
        if (!cancelled) setLoadingDetails(false);
      });

    // Ignore les réponses obsolètes après fermeture ou changement de dossier.
    return () => {
      cancelled = true;
    };
  }, [selectedId, loadingDetails]);

  async function reviewDocument(
    document: AccessApplicationDocument,
    decision: "APPROVE" | "REQUEST_REPLACEMENT" | "REJECT",
  ) {
    if (!selected || loadingDetails) return;
    if (decision !== "APPROVE" && documentNote.trim().length < 10) {
      notifyError(
        "Observation requise",
        "Expliquez précisément la correction attendue en au moins 10 caractères.",
      );
      return;
    }

    setSaving(true);
    try {
      const updated = await adminAccessService.reviewDocument(
        selected.id,
        document.id,
        decision,
        documentNote,
      );
      setSelected((current) => current?.id === selected.id
        ? {
            ...current,
            documents: current.documents.map((item) => (
              item.id === updated.id ? updated : item
            )),
          }
        : current);
      setDocumentInReview(null);
      setDocumentNote("");
      notifySuccess(
        decision === "APPROVE"
          ? "Pièce approuvée"
          : "Décision documentaire enregistrée",
      );
    } catch (reviewError) {
      notifyError(
        "La pièce n'a pas été mise à jour",
        reviewError instanceof Error ? reviewError.message : undefined,
      );
    } finally {
      setSaving(false);
    }
  }

  async function submitDecision() {
    if (!selected || !decision || loadingDetails) return;
    if (decision !== "APPROVE" && note.trim().length < 10) {
      notifyError("Observation requise", "Expliquez la décision en au moins 10 caractères.");
      return;
    }

    setSaving(true);
    try {
      const updated = await adminAccessService.reviewApplication(
        selected.id,
        decision,
        note,
      );
      setApplications((current) => current.map((application) => (
        application.id === updated.id ? updated : application
      )));
      setSelected((current) => current?.id === selected.id
        ? {
            ...current,
            ...updated,
            documents: updated.documents ?? current.documents,
          }
        : current);
      setDecision(null);
      setNote("");
      notifySuccess(
        decision === "APPROVE"
          ? "Validation enregistrée"
          : "Décision enregistrée",
        decision === "APPROVE" && updated.approvals.length < updated.requiredApprovals
          ? "Une seconde validation par un autre administrateur reste nécessaire."
          : undefined,
      );
    } catch (reviewError) {
      notifyError(
        "La décision n'a pas été enregistrée",
        reviewError instanceof Error ? reviewError.message : undefined,
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Conformité et accès"
        title="Demandes de vérification"
        description="Examinez les institutions et professionnels, contrôlez leurs justificatifs et appliquez la double validation lorsque celle-ci est requise."
        actions={(
          <Button variant="outline" onClick={() => void load()} disabled={loading}>
            <RefreshCw /> Actualiser
          </Button>
        )}
      />

      <div className="grid gap-3 sm:grid-cols-4">
        <Metric label="À examiner" value={applications.filter((item) => item.status === "SUBMITTED").length} />
        <Metric label="En cours" value={applications.filter((item) => item.status === "UNDER_REVIEW").length} />
        <Metric label="Corrections" value={applications.filter((item) => item.status === "REVISION_REQUIRED").length} />
        <Metric label="Double validation" value={applications.filter((item) => item.requiredApprovals > 1 && item.approvals.length < item.requiredApprovals).length} />
      </div>

      <div className="flex gap-2 overflow-x-auto rounded-xl border bg-card p-2" role="group" aria-label="Filtrer les demandes">
        {([
          ["ALL", "Toutes"],
          ["SUBMITTED", "Soumises"],
          ["UNDER_REVIEW", "En examen"],
          ["REVISION_REQUIRED", "Corrections"],
        ] as const).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value)}
            className={`shrink-0 rounded-lg px-3 py-2 text-sm font-medium ${filter === value ? "bg-secondary text-secondary-foreground" : "text-muted-foreground hover:bg-muted"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? <Loader variant="page" label="Chargement des demandes" /> : null}
      {!loading && error ? <ErrorState description={error} onRetry={() => void load()} /> : null}
      {!loading && !error && !visibleApplications.length ? (
        <EmptyState
          icon={FileCheck2}
          title="Aucune demande dans cette vue"
          description="Les nouvelles inscriptions apparaîtront ici dès leur soumission au service HERITIA API."
        />
      ) : null}

      {!loading && !error && visibleApplications.length ? (
        <div className="overflow-hidden rounded-2xl border bg-card">
          <div className="hidden grid-cols-[1.35fr_1fr_0.75fr_0.65fr_auto] gap-4 border-b bg-muted/35 px-5 py-3 text-xs font-semibold text-muted-foreground lg:grid">
            <span>Demande</span>
            <span>Type d'accès</span>
            <span>Statut</span>
            <span>Validations</span>
            <span className="sr-only">Action</span>
          </div>
          <div className="divide-y">
            {visibleApplications.map((application) => {
              const access = getAdminAccessDefinition(application.accessType);
              return (
                <article key={application.id} className="grid gap-4 px-5 py-4 lg:grid-cols-[1.35fr_1fr_0.75fr_0.65fr_auto] lg:items-center">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{application.organizationName ?? application.applicantName}</p>
                    <p className="mt-1 truncate text-xs text-muted-foreground">{application.administrativeIdentifier}</p>
                  </div>
                  <p className="text-sm text-muted-foreground">{access?.label ?? application.accessType}</p>
                  <Badge variant={application.status === "ACTIVE" || application.status === "APPROVED" ? "success" : application.status === "REJECTED" ? "destructive" : "warning"} className="w-fit">
                    {statusLabels[application.status]}
                  </Badge>
                  <p className="text-sm font-medium">{application.approvals.length}/{application.requiredApprovals}</p>
                  <Button variant="outline" size="sm" onClick={() => openApplication(application)}>
                    <Eye /> Examiner
                  </Button>
                </article>
              );
            })}
          </div>
        </div>
      ) : null}

      <Dialog open={Boolean(selected)} onOpenChange={(open) => { if (!open) closeApplication(); }}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
          {selected ? (
            <>
              <DialogHeader>
                <DialogTitle>{selected.organizationName ?? selected.applicantName}</DialogTitle>
                <DialogDescription>{selected.administrativeIdentifier} · {getAdminAccessDefinition(selected.accessType)?.label}</DialogDescription>
              </DialogHeader>

              <div className="space-y-5 py-5">
                <div className="grid gap-3 sm:grid-cols-3">
                  <Detail label="Statut" value={statusLabels[selected.status]} />
                  <Detail label="Documents" value={String(selected.documentCount)} />
                  <Detail label="Validations" value={`${selected.approvals.length}/${selected.requiredApprovals}`} />
                </div>

                <section>
                  <h3 className="text-sm font-semibold">Pièces justificatives</h3>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    Les liens de consultation doivent être temporaires et autorisés
                    par le serveur. Chaque décision reste associée à la pièce concernée.
                  </p>
                  {loadingDetails ? (
                    <Loader className="mt-3 rounded-xl border" label="Chargement des pièces" />
                  ) : null}
                  {!loadingDetails && !selected.documents.length ? (
                    <p className="mt-3 rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
                      Aucune pièce détaillée n'est disponible pour cette demande.
                    </p>
                  ) : null}
                  <div className="mt-3 space-y-3">
                    {selected.documents.map((document) => (
                      <article key={document.id} className="rounded-xl border p-4">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                          <FileCheck2 className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-semibold">{document.name}</p>
                              <Badge variant={document.status === "APPROVED"
                                ? "success"
                                : document.status === "REJECTED" || document.status === "REPLACEMENT_REQUIRED" || document.status === "MISSING"
                                  ? "destructive"
                                  : "warning"}
                              >
                                {documentStatusLabels[document.status]}
                              </Badge>
                            </div>
                            {document.description ? (
                              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                                {document.description}
                              </p>
                            ) : null}
                            {document.reviewNote ? (
                              <p className="mt-2 rounded-lg bg-muted/40 p-2 text-xs leading-5">
                                Observation : {document.reviewNote}
                              </p>
                            ) : null}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {document.downloadUrl ? (
                              <Button variant="outline" size="sm" asChild>
                                <a href={document.downloadUrl} target="_blank" rel="noreferrer">
                                  <Download /> Consulter
                                </a>
                              </Button>
                            ) : null}
                            {canReview && document.status !== "MISSING" ? (
                              <>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  disabled={saving || loadingDetails}
                                  onClick={() => void reviewDocument(document, "APPROVE")}
                                >
                                  <CheckCircle2 /> Approuver
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setDocumentInReview(document);
                                    setDocumentNote(document.reviewNote ?? "");
                                  }}
                                >
                                  <FileWarning /> Remplacement
                                </Button>
                              </>
                            ) : null}
                          </div>
                        </div>

                        {documentInReview?.id === document.id ? (
                          <div className="mt-4 space-y-3 border-t pt-4">
                            <Label htmlFor={`document-note-${document.id}`}>
                              Correction demandée pour cette pièce
                            </Label>
                            <Textarea
                              id={`document-note-${document.id}`}
                              value={documentNote}
                              className="min-h-20"
                              maxLength={800}
                              placeholder="Précisez le document attendu ou le problème constaté."
                              onChange={(event) => setDocumentNote(event.target.value)}
                            />
                            <div className="flex flex-wrap justify-end gap-2">
                              <Button
                                type="button"
                                variant="ghost"
                                onClick={() => { setDocumentInReview(null); setDocumentNote(""); }}
                              >
                                Annuler
                              </Button>
                              <Button
                                type="button"
                                loading={saving}
                                loadingLabel="Enregistrement"
                                onClick={() => void reviewDocument(document, "REQUEST_REPLACEMENT")}
                              >
                                Demander le remplacement
                              </Button>
                            </div>
                          </div>
                        ) : null}
                      </article>
                    ))}
                  </div>
                </section>

                <section>
                  <h3 className="text-sm font-semibold">Historique des validations</h3>
                  <div className="mt-3 space-y-2">
                    {selected.approvals.length ? selected.approvals.map((approval) => (
                      <div key={`${approval.reviewerId}-${approval.decidedAt}`} className="flex items-center gap-3 rounded-xl border p-3">
                        <CheckCircle2 className="size-5 shrink-0 text-success" />
                        <div>
                          <p className="text-sm font-medium">{approval.reviewerName}</p>
                          <p className="text-xs text-muted-foreground">{new Date(approval.decidedAt).toLocaleString("fr-CD")}</p>
                        </div>
                      </div>
                    )) : <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">Aucune validation enregistrée.</p>}
                  </div>
                </section>

                {canReview ? (
                  <section>
                    <h3 className="text-sm font-semibold">Décision</h3>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      <DecisionButton selected={decision === "APPROVE"} icon={CheckCircle2} label="Approuver" onClick={() => setDecision("APPROVE")} />
                      <DecisionButton selected={decision === "REQUEST_REVISION"} icon={RotateCcw} label="Demander des corrections" onClick={() => setDecision("REQUEST_REVISION")} />
                      <DecisionButton selected={decision === "SUSPEND"} icon={PauseCircle} label="Suspendre l'examen" onClick={() => setDecision("SUSPEND")} />
                      <DecisionButton selected={decision === "REJECT"} icon={XCircle} label="Rejeter" onClick={() => setDecision("REJECT")} destructive />
                    </div>
                    <div className="mt-4 space-y-2">
                      <Label htmlFor="review-note">Observation {decision && decision !== "APPROVE" ? "obligatoire" : "optionnelle"}</Label>
                      <Textarea id="review-note" value={note} onChange={(event) => setNote(event.target.value)} className="min-h-24" maxLength={1200} />
                    </div>
                  </section>
                ) : (
                  <p className="rounded-xl border bg-muted/30 p-4 text-sm text-muted-foreground">Votre rôle autorise la consultation, mais pas l'enregistrement d'une décision.</p>
                )}
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={closeApplication}>Fermer</Button>
                {canReview ? <Button onClick={() => void submitDecision()} disabled={!decision || loadingDetails} loading={saving} loadingLabel="Enregistrement">Enregistrer la décision</Button> : null}
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-muted/25 p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-semibold">{value}</p>
    </div>
  );
}

function DecisionButton({
  selected,
  icon: Icon,
  label,
  onClick,
  destructive = false,
}: {
  selected: boolean;
  icon: typeof Clock3;
  label: string;
  onClick: () => void;
  destructive?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`flex items-center gap-3 rounded-xl border p-3 text-left text-sm font-medium transition-colors ${selected ? destructive ? "border-destructive bg-destructive/5 text-destructive" : "border-primary bg-secondary text-secondary-foreground" : "hover:bg-muted/45"}`}
    >
      <Icon className="size-4" />
      {label}
    </button>
  );
}
