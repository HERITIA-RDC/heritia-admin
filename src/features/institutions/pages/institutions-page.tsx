import {
  Building2,
  Eye,
  FileCheck2,
  LockKeyhole,
  Search,
  ShieldAlert,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/features/authentication/use-auth";
import type {
  InstitutionRecord,
  InstitutionStatus,
} from "@/features/institutions/types";
import { institutionService } from "@/services/institutions/institution.service";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { notifySuccess } from "@/shared/components/feedback/notifications";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { ConfirmDialog } from "@/shared/components/overlays/confirm-dialog";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { normalizeSearchText } from "@/shared/utils/normalize-search-text";

const typeLabels = {
  SCHOOL: "School",
  UNIVERSITY: "University",
  MUSEUM: "Museum",
  NATIONAL_PARK: "National park",
} as const;

const statusLabels: Record<InstitutionStatus, string> = {
  PENDING: "Pending",
  VERIFIED: "Verified",
  REVISION_REQUIRED: "Revision required",
  SUSPENDED: "Suspended",
};

export function InstitutionsPage() {
  const { session, activeMembership } = useAuth();
  const [institutions, setInstitutions] = useState(institutionService.list());
  const [query, setQuery] = useState("");
  const [type, setType] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [selected, setSelected] = useState<InstitutionRecord | null>(null);
  const [suspendTarget, setSuspendTarget] = useState<InstitutionRecord | null>(null);

  useEffect(() => {
    const refresh = () => setInstitutions(institutionService.list());
    window.addEventListener("heritia:institutions-updated", refresh);
    return () => window.removeEventListener("heritia:institutions-updated", refresh);
  }, []);

  if (!session || !activeMembership) return null;
  const currentSession = session;
  const currentMembership = activeMembership;
  const isPlatform = activeMembership.workspace.type === "HERITIA";
  const isSuperAdmin = activeMembership.permissions.includes("security.manage");
  const scoped = isPlatform
    ? institutions
    : institutions.filter((item) => item.id === activeMembership.workspace.id);
  const needle = normalizeSearchText(query);
  const filtered = scoped.filter((item) => normalizeSearchText(
    `${item.name} ${item.address} ${item.registrationNumber}`,
  ).includes(needle)
    && (type === "ALL" || item.type === type)
    && (status === "ALL" || item.status === status));

  function updateStatus(
    item: InstitutionRecord,
    nextStatus: InstitutionStatus,
    justification: string,
  ) {
    institutionService.updateStatus({
      id: item.id,
      status: nextStatus,
      actorId: currentSession.user.id,
      actorName: currentSession.user.name,
      workspaceId: currentMembership.workspace.id,
      workspaceName: currentMembership.workspace.name,
      justification,
    });
    setSelected((current) => current?.id === item.id
      ? { ...current, status: nextStatus }
      : current);
    notifySuccess("Institution status updated");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={isPlatform ? "Registered institutions" : "Institution profile"}
        title={isPlatform ? "Institutions" : activeMembership.workspace.name}
        description={isPlatform
          ? "Institutions come from HERITIA Web registration. They can be reviewed, verified, or suspended here, but never created manually."
          : "Review the institution’s public information and verification state."}
      />

      <section className="grid gap-3 sm:grid-cols-3">
        <Summary
          label="Visible institutions"
          value={String(scoped.length)}
          icon={Building2}
        />
        <Summary
          label="Verified"
          value={String(scoped.filter((item) => item.status === "VERIFIED").length)}
          icon={FileCheck2}
        />
        <Summary
          label="Linked members"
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
                placeholder="Name, address, or registration number…"
                aria-label="Search institutions"
              />
            </div>
            <select
              value={type}
              onChange={(event) => setType(event.target.value)}
              className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
              aria-label="Filter by type"
            >
              <option value="ALL">All types</option>
              {Object.entries(typeLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
              aria-label="Filter by status"
            >
              <option value="ALL">All statuses</option>
              {Object.entries(statusLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </CardContent>
        </Card>
      ) : null}

      {filtered.length ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {filtered.map((item) => (
            <Card key={item.id}>
              <CardContent className="space-y-4 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-primary uppercase">
                      {typeLabels[item.type]}
                    </p>
                    <h2 className="mt-2 text-lg font-semibold">{item.name}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {item.address}
                    </p>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <MiniStat label="Members" value={item.members} />
                  <MiniStat label="Contributions" value={item.contributions} />
                  <MiniStat label="Admins" value={item.admins} />
                </div>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setSelected(item)}
                >
                  <Eye />
                  View record
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Building2}
          title="No institutions"
          description="No registered institution matches these filters."
        />
      )}

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => !open && setSelected(null)}
      >
        <DialogContent className="max-h-[94vh] max-w-4xl overflow-x-hidden overflow-y-auto">
          {selected ? (
            <>
              <DialogHeader>
                <DialogTitle>{selected.name}</DialogTitle>
                <DialogDescription>{selected.description}</DialogDescription>
              </DialogHeader>
              <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Detail label="Type" value={typeLabels[selected.type]} />
                <Detail label="Registration number" value={selected.registrationNumber} />
                <Detail label="Postal box" value={selected.postalBox ?? "Not provided"} />
                <Detail label="Address" value={selected.address} />
                <Detail label="Year founded" value={String(selected.foundedYear)} />
                <Detail
                  label="Calculated age"
                  value={`${new Date().getFullYear() - selected.foundedYear} years`}
                />
                <Detail label="Public email" value={selected.publicEmail} />
                <Detail label="Phone" value={selected.phone} />
                <Detail label="Website" value={selected.website} />
              </dl>

              <Card className="mt-5 border-warning/25 bg-warning/5">
                <CardHeader>
                  <div className="flex items-center justify-between gap-3">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <LockKeyhole className="size-4" />
                      Private documents
                    </CardTitle>
                    <Badge variant="warning">Read only</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {isSuperAdmin ? (
                    <div className="space-y-2">
                      {selected.legalDocuments.map((document) => (
                        <div
                          key={document.id}
                          className="flex items-center justify-between rounded-xl border bg-card p-3"
                        >
                          <span className="text-sm font-medium">{document.name}</span>
                          <Badge variant="outline">{document.status}</Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm leading-6 text-muted-foreground">
                      These documents are not required for your assignment. Their existence and status remain visible, but their contents do not.
                    </p>
                  )}
                </CardContent>
              </Card>

              {isSuperAdmin ? (
                <div className="mt-5 flex flex-wrap gap-2">
                  {selected.status !== "VERIFIED" ? (
                    <Button
                      onClick={() => updateStatus(
                        selected,
                        "VERIFIED",
                        "File verified by the Super Admin.",
                      )}
                    >
                      <FileCheck2 />
                      Verify
                    </Button>
                  ) : null}
                  {selected.status !== "SUSPENDED" ? (
                    <Button
                      variant="destructive"
                      onClick={() => setSuspendTarget(selected)}
                    >
                      <ShieldAlert />
                      Suspend
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(suspendTarget)}
        onOpenChange={(open) => !open && setSuspendTarget(null)}
        title="Suspend this institution?"
        description="Administrative access will be marked as suspended. The action remains in the audit history."
        confirmLabel="Suspend"
        variant="destructive"
        onConfirm={() => {
          if (!suspendTarget) return;
          updateStatus(
            suspendTarget,
            "SUSPENDED",
            "Suspension confirmed by the Super Admin.",
          );
          setSuspendTarget(null);
        }}
      />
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

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl bg-muted/50 p-3">
      <p className="text-lg font-semibold">{value}</p>
      <p className="mt-1 text-[10px] text-muted-foreground uppercase">{label}</p>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm font-medium">{value}</dd>
    </div>
  );
}

