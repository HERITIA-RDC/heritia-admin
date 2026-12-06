import {
  CheckCheck,
  Eye,
  FileCheck2,
  Search,
  Send,
  XCircle,
} from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "@/features/authentication/use-auth";
import type { WorkflowActor } from "@/features/content-governance/types";
import { ContributionDetail } from "@/features/contributions/components/contribution-detail";
import { WorkflowBadge } from "@/features/contributions/components/workflow-badge";
import type { Contribution } from "@/features/contributions/types";
import { contributionService } from "@/services/contributions/contribution.service";
import { notifySuccess } from "@/shared/components/feedback/notifications";
import { EmptyState } from "@/shared/components/feedback/empty-state";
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
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import { formatDateTime } from "@/shared/utils/date";
import { normalizeSearchText } from "@/shared/utils/normalize-search-text";
import type { ContentWorkflowStatus } from "@/shared/types";

type Decision = "REVISION_REQUIRED" | "REJECTED";

export function ReviewCenterPage() {
  const { session, activeMembership } = useAuth();
  const [contributions, setContributions] = useState(contributionService.list());
  const [selected, setSelected] = useState<Contribution | null>(null);
  const [decision, setDecision] = useState<Decision | null>(null);
  const [query, setQuery] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    const refresh = () => {
      const next = contributionService.list();
      setContributions(next);
      setSelected((current) => current
        ? next.find((item) => item.id === current.id) ?? null
        : null);
    };
    window.addEventListener("heritia:contributions-updated", refresh);
    return () => window.removeEventListener("heritia:contributions-updated", refresh);
  }, []);

  if (!session || !activeMembership) return null;
  const canReview = activeMembership.permissions.includes("articles.review");
  const canApprove = activeMembership.permissions.includes("articles.approve");
  const canPublish = activeMembership.permissions.includes("articles.publish");
  const actor: WorkflowActor = {
    userId: session.user.id,
    name: session.user.name,
    workspaceId: activeMembership.workspace.id,
    workspaceName: activeMembership.workspace.name,
    workspaceType: activeMembership.workspace.type,
    permissions: activeMembership.permissions,
  };
  const reviewableStatuses: readonly ContentWorkflowStatus[] = [
    "SUBMITTED",
    "UNDER_REVIEW",
    "APPROVED",
    "REJECTED",
    "PUBLISHED",
  ];
  const needle = normalizeSearchText(query);
  const statusFilter = searchParams.get("status") ?? "ALL";
  const filtered = contributions
    .filter((item) => reviewableStatuses.includes(item.status))
    .filter((item) => statusFilter === "ALL" || item.status === statusFilter)
    .filter((item) => normalizeSearchText(
      `${item.title} ${item.contributorName} ${item.workspaceName} ${item.category}`,
    ).includes(needle));

  function transition(
    item: Contribution,
    status: ContentWorkflowStatus,
    action: string,
    comment?: string,
  ) {
    // Chaque décision alimente à la fois la timeline et l'information du contributeur.
    contributionService.transition(item.id, status, actor, action, comment);
    const next = contributionService.get(item.id);
    setContributions(contributionService.list());
    setSelected(next);
    notifySuccess(action, `Le statut est maintenant ${status.replaceAll("_", " ")}.`);
  }

  function submitDecision(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || !decision) return;
    const form = new FormData(event.currentTarget);
    const reason = String(form.get("reason") ?? "").trim();
    const comment = String(form.get("comment") ?? "").trim();
    const instructions = String(form.get("instructions") ?? "").trim();
    const details = [reason, comment, instructions].filter(Boolean).join(" — ");
    transition(
      selected,
      decision,
      decision === "REJECTED" ? "Rejeté" : "Révision demandée",
      details,
    );
    setDecision(null);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration centrale HERITIA"
        title="Validation des contenus"
        description="Examinez toutes les informations d’une contribution, demandez une correction, approuvez puis publiez selon vos permissions."
      />
      <Card>
        <CardContent className="p-4">
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
            <div className="relative">
              <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input value={query} onChange={(event) => setQuery(event.target.value)} className="pl-9" placeholder="Rechercher par contenu, auteur, institution ou catégorie…" aria-label="Rechercher dans la file de validation" />
            </div>
            <select
              value={statusFilter}
              onChange={(event) => setSearchParams(
                event.target.value === "ALL" ? {} : { status: event.target.value },
              )}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              aria-label="Filtrer la file par statut"
            >
              <option value="ALL">Tous les statuts</option>
              {reviewableStatuses.map((item) => (
                <option key={item} value={item}>{item.replaceAll("_", " ")}</option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {filtered.length ? (
        <Card className="overflow-hidden">
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="border-b bg-muted/60 text-xs text-muted-foreground">
                <tr>
                  <th className="px-5 py-3">Contribution</th><th className="px-5 py-3">Auteur / institution</th><th className="px-5 py-3">Type</th><th className="px-5 py-3">Priorité</th><th className="px-5 py-3">Examinateur</th><th className="px-5 py-3">Statut</th><th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-muted/30">
                    <td className="px-5 py-4"><p className="font-semibold">{item.title}</p><p className="mt-1 text-xs text-muted-foreground">{item.category} · {formatDateTime(item.submittedAt ?? item.updatedAt)}</p></td>
                    <td className="px-5 py-4"><p>{item.contributorName}</p><p className="text-xs text-muted-foreground">{item.institution}</p></td>
                    <td className="px-5 py-4">{item.type.replaceAll("_", " ")}</td>
                    <td className="px-5 py-4">{item.priority}</td>
                    <td className="px-5 py-4">{item.reviewer ?? "Non assigné"}</td>
                    <td className="px-5 py-4"><WorkflowBadge status={item.status} /></td>
                    <td className="px-5 py-4 text-right"><Button variant="outline" size="sm" onClick={() => setSelected(item)}><Eye />Examiner</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="divide-y lg:hidden">
            {filtered.map((item) => (
              <article key={item.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3"><div><p className="font-semibold">{item.title}</p><p className="mt-1 text-xs text-muted-foreground">{item.contributorName} · {item.institution}</p></div><WorkflowBadge status={item.status} /></div>
                <Button variant="outline" size="sm" className="w-full" onClick={() => setSelected(item)}><Eye />Examiner la contribution</Button>
              </article>
            ))}
          </div>
        </Card>
      ) : <EmptyState icon={FileCheck2} title="File de validation vide" description="Aucune contribution ne correspond à la recherche." />}

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[94vh] max-w-6xl overflow-x-hidden overflow-y-auto">
          {selected ? (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl">{selected.title}</DialogTitle>
                <DialogDescription>Le reviewer dispose ici de toutes les informations fournies.</DialogDescription>
              </DialogHeader>
              <div className="mt-5"><ContributionDetail contribution={selected} /></div>
              <DialogFooter className="sticky bottom-0 -mx-6 -mb-6 border-t bg-card p-4">
                {selected.status === "SUBMITTED" && canReview ? <Button onClick={() => transition(selected, "UNDER_REVIEW", "Review commencée")}><Eye />Commencer la review</Button> : null}
                {selected.status === "UNDER_REVIEW" && canReview ? <Button variant="outline" onClick={() => setDecision("REVISION_REQUIRED")}><Send />Demander une révision</Button> : null}
                {selected.status === "UNDER_REVIEW" && canReview ? <Button variant="destructive" onClick={() => setDecision("REJECTED")}><XCircle />Rejeter</Button> : null}
                {selected.status === "UNDER_REVIEW" && canApprove ? <Button onClick={() => transition(selected, "APPROVED", "Approuvé")}><CheckCheck />Approuver</Button> : null}
                {selected.status === "APPROVED" && canPublish ? <Button onClick={() => transition(selected, "PUBLISHED", "Publié")}><Send />Publier sur HERITIA</Button> : null}
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(decision)} onOpenChange={(open) => !open && setDecision(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{decision === "REJECTED" ? "Rejeter la contribution" : "Demander une révision"}</DialogTitle>
            <DialogDescription>Le contributeur recevra ces informations dans son centre de notifications.</DialogDescription>
          </DialogHeader>
          <form className="mt-5 space-y-4" onSubmit={submitDecision}>
            <div className="space-y-2"><Label htmlFor="decision-reason">Raison</Label><Input id="decision-reason" name="reason" required autoFocus /></div>
            <div className="space-y-2"><Label htmlFor="decision-comment">Commentaire</Label><Textarea id="decision-comment" name="comment" required /></div>
            <div className="space-y-2"><Label htmlFor="decision-instructions">Instructions ou fichiers concernés</Label><Textarea id="decision-instructions" name="instructions" /></div>
            <DialogFooter><Button type="button" variant="outline" onClick={() => setDecision(null)}>Annuler</Button><Button type="submit" variant={decision === "REJECTED" ? "destructive" : "primary"}>Confirmer</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
