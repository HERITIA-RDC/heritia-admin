import {
  CheckCheck,
  Eye,
  FileClock,
  LockKeyhole,
  Search,
  ShieldCheck,
  UserRoundCog,
  Users,
  XCircle,
} from "lucide-react";
import {
  type FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "@/features/authentication/use-auth";
import type { UserUpdateRequest } from "@/features/governance/types";
import type {
  AdminUserRecord,
  UserAccountStatus,
  UserProfileType,
} from "@/features/users/types";
import { activityService } from "@/services/activity/activity.service";
import { governanceService } from "@/services/governance/governance.service";
import { userService } from "@/services/users/user.service";
import { AvatarDisplay } from "@/shared/components/data-display/avatar-display";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { notifySuccess } from "@/shared/components/feedback/notifications";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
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

const profileLabels: Record<UserProfileType, string> = {
  HERITIA_ADMIN: "Administrateur HERITIA",
  INSTITUTION_ADMIN: "Administrateur d’institution",
  COMMUNITY_ADMIN: "Administrateur de communauté",
  EXPERT: "Expert",
  TEACHER: "Enseignant",
  STUDENT: "Étudiant",
  PUPIL: "Élève",
};

const statusLabels: Record<UserAccountStatus, string> = {
  ACTIVE: "Actif",
  PENDING_VERIFICATION: "Vérification en attente",
  VERIFIED: "Vérifié",
  REVISION_REQUIRED: "Révision demandée",
  SUSPENDED: "Suspendu",
};

function statusVariant(status: UserAccountStatus) {
  if (status === "SUSPENDED") return "destructive" as const;
  if (status === "PENDING_VERIFICATION" || status === "REVISION_REQUIRED") {
    return "warning" as const;
  }
  return "success" as const;
}

export function UsersPage() {
  const { session, activeMembership } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [users, setUsers] = useState(userService.list());
  const [requests, setRequests] = useState(
    governanceService.listUserUpdateRequests(),
  );
  const [query, setQuery] = useState("");
  const [profileType, setProfileType] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [workspace, setWorkspace] = useState("ALL");
  const [selected, setSelected] = useState<AdminUserRecord | null>(null);
  const [requestTarget, setRequestTarget] = useState<AdminUserRecord | null>(null);

  useEffect(() => {
    const refresh = () => {
      setUsers(userService.list());
      setRequests(governanceService.listUserUpdateRequests());
    };
    window.addEventListener("heritia:users-updated", refresh);
    window.addEventListener("heritia:governance-updated", refresh);
    return () => {
      window.removeEventListener("heritia:users-updated", refresh);
      window.removeEventListener("heritia:governance-updated", refresh);
    };
  }, []);

  const visibleUsers = useMemo(() => {
    if (!session || !activeMembership) return [];
    if (activeMembership.workspace.type === "HERITIA") return users;
    if (session.user.id === "demo-teacher") {
      return users.filter((item) => item.studentGroups?.some(
        (group) => group === "6e A" || group === "6e B",
      ));
    }
    return users.filter(
      (item) => item.workspaceId === activeMembership.workspace.id,
    );
  }, [activeMembership, session, users]);

  if (!session || !activeMembership) return null;
  const currentSession = session;
  const currentMembership = activeMembership;
  const isSuperAdmin = activeMembership.permissions.includes("security.manage");
  const canRequestUpdate = activeMembership.workspace.type === "HERITIA"
    && activeMembership.permissions.includes("users.update");
  const showRequests = searchParams.get("view") === "requests";
  const workspaces = Array.from(
    new Set(visibleUsers.map((item) => item.workspaceName)),
  );
  const needle = normalizeSearchText(query);
  const filtered = visibleUsers.filter((item) => {
    const haystack = normalizeSearchText(
      `${item.name} ${item.emailPublic ?? ""} ${item.role} ${item.institution} ${item.workspaceName}`,
    );
    return (!needle || haystack.includes(needle))
      && (profileType === "ALL" || item.profileType === profileType)
      && (status === "ALL" || item.status === status)
      && (workspace === "ALL" || item.workspaceName === workspace);
  });

  function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!requestTarget) return;
    const form = new FormData(event.currentTarget);
    governanceService.requestUserUpdate({
      targetUserId: requestTarget.id,
      targetUserName: requestTarget.name,
      field: String(form.get("field") ?? "Titre public"),
      previousValue: String(form.get("previousValue") ?? ""),
      proposedValue: String(form.get("proposedValue") ?? ""),
      justification: String(form.get("justification") ?? ""),
      requestedById: currentSession.user.id,
      requestedByName: currentSession.user.name,
      workspaceId: currentMembership.workspace.id,
      workspaceName: currentMembership.workspace.name,
    });
    setRequestTarget(null);
    notifySuccess(
      "Demande envoyée",
      "Le Super Admin a été notifié et doit examiner la demande.",
    );
  }

  function reviewRequest(item: UserUpdateRequest, approved: boolean) {
    governanceService.reviewUserUpdateRequest(
      item.id,
      approved,
      { id: currentSession.user.id, name: currentSession.user.name },
    );
    if (approved) {
      userService.applyApprovedChange(
        item.targetUserId,
        item.field,
        item.proposedValue,
      );
    }
    activityService.record({
      actorId: currentSession.user.id,
      actorName: currentSession.user.name,
      action: approved ? "USER_CHANGE_APPLIED" : "USER_CHANGE_NOT_APPLIED",
      resourceType: "user",
      resourceId: item.targetUserId,
      resourceLabel: item.targetUserName,
      workspaceId: currentMembership.workspace.id,
      workspaceName: currentMembership.workspace.name,
      metadata: {
        field: item.field,
        decision: approved ? "APPROVED" : "REJECTED",
      },
    });
    notifySuccess(approved ? "Modification approuvée" : "Demande rejetée");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={currentMembership.workspace.type === "HERITIA"
          ? "Relations, périmètres et accès"
          : "Membres autorisés de l’espace"}
        title="Utilisateurs"
        description="Les comptes proviennent exclusivement de HERITIA Web. Consultez leurs rattachements et demandez ici des modifications de profil traçables."
        actions={currentMembership.workspace.type === "HERITIA" ? (
          <Button
            variant={showRequests ? "primary" : "outline"}
            onClick={() => setSearchParams(showRequests ? {} : { view: "requests" })}
          >
            <FileClock />
            Demandes ({requests.filter((item) => item.status === "PENDING").length})
          </Button>
        ) : undefined}
      />

      {showRequests ? (
        <RequestsPanel
          requests={requests}
          canReview={isSuperAdmin}
          onReview={reviewRequest}
        />
      ) : (
        <>
          <section
            className="grid gap-3 sm:grid-cols-3"
            aria-label="Synthèse des utilisateurs"
          >
            <Summary
              label="Profils visibles"
              value={String(visibleUsers.length)}
              icon={Users}
            />
            <Summary
              label="Vérifiés"
              value={String(visibleUsers.filter((item) => item.verification === "VERIFIED").length)}
              icon={ShieldCheck}
            />
            <Summary
              label="Périmètres représentés"
              value={String(new Set(visibleUsers.map((item) => item.workspaceId)).size)}
              icon={UserRoundCog}
            />
          </section>

          <Card>
            <CardContent className="grid gap-3 p-4 xl:grid-cols-[minmax(240px,1fr)_180px_180px_220px]">
              <div className="relative">
                <Search
                  className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  className="pl-9"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Nom, rôle ou institution"
                  aria-label="Rechercher des utilisateurs"
                />
              </div>
              <FilterSelect
                label="Type de profil"
                value={profileType}
                onChange={setProfileType}
                options={Object.entries(profileLabels)}
              />
              <FilterSelect
                label="Statut"
                value={status}
                onChange={setStatus}
                options={Object.entries(statusLabels)}
              />
              <FilterSelect
                label="Espace"
                value={workspace}
                onChange={setWorkspace}
                options={workspaces.map((item) => [item, item])}
              />
            </CardContent>
          </Card>

          {filtered.length ? (
            <UsersTable
              users={filtered}
              canRequestUpdate={canRequestUpdate}
              onView={setSelected}
              onRequest={setRequestTarget}
            />
          ) : (
            <EmptyState
              icon={Users}
              title="Aucun utilisateur"
              description="Aucun compte autorisé ne correspond à ces filtres."
            />
          )}
        </>
      )}

      <UserDetailsDialog
        user={selected}
        canReadPrivate={isSuperAdmin}
        onOpenChange={(open) => !open && setSelected(null)}
      />

      <Dialog
        open={Boolean(requestTarget)}
        onOpenChange={(open) => !open && setRequestTarget(null)}
      >
        <DialogContent>
          {requestTarget ? (
            <>
              <DialogHeader>
                <DialogTitle>Demander une modification de profil</DialogTitle>
                <DialogDescription>
                  Cette demande concerne {requestTarget.name}. Une justification est requise et aucune donnée privée ne sera modifiée directement.
                </DialogDescription>
              </DialogHeader>
              <form className="mt-5 space-y-4" onSubmit={submitRequest}>
                <Field label="Champ" id="request-field">
                  <select
                    id="request-field"
                    name="field"
                    className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"
                    defaultValue="Titre public"
                  >
                    <option>Titre public</option>
                    <option>Institution</option>
                    <option>Présentation publique</option>
                  </select>
                </Field>
                <Field label="Valeur actuelle" id="request-previous">
                  <Input
                    id="request-previous"
                    name="previousValue"
                    defaultValue={requestTarget.role}
                    readOnly
                  />
                </Field>
                <Field label="Valeur proposée" id="request-proposed">
                  <Input id="request-proposed" name="proposedValue" required />
                </Field>
                <Field label="Justification" id="request-justification">
                  <Textarea
                    id="request-justification"
                    name="justification"
                    required
                    minLength={20}
                  />
                </Field>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setRequestTarget(null)}
                  >
                    Annuler
                  </Button>
                  <Button type="submit">Envoyer au Super Admin</Button>
                </DialogFooter>
              </form>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function UsersTable({
  users,
  canRequestUpdate,
  onView,
  onRequest,
}: {
  users: readonly AdminUserRecord[];
  canRequestUpdate: boolean;
  onView: (user: AdminUserRecord) => void;
  onRequest: (user: AdminUserRecord) => void;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="hidden overflow-x-auto xl:block">
        <table className="w-full min-w-[900px] table-fixed text-left text-sm">
          <colgroup>
            <col className="w-[25%]" />
            <col className="w-[19%]" />
            <col className="w-[25%]" />
            <col className="w-[13%]" />
            <col className="w-[18%]" />
          </colgroup>
          <thead className="border-b bg-muted/60 text-xs text-muted-foreground">
            <tr>
              <th className="px-5 py-3">Utilisateur</th>
              <th className="px-5 py-3">Rôle</th>
              <th className="px-5 py-3">Institution / espace</th>
              <th className="px-5 py-3">Statut</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {users.map((item) => (
              <tr key={item.id} className="hover:bg-muted/30">
                <td className="px-5 py-4">
                  <div title={`${item.name} · ${item.emailPublic ?? "Adresse privée"}`}>
                    <AvatarDisplay
                      name={item.name}
                      subtitle={item.emailPublic ?? "Adresse privée"}
                    />
                  </div>
                </td>
                <td className="px-5 py-4">
                  <p className="line-clamp-2" title={item.role}>{item.role}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {profileLabels[item.profileType]}
                  </p>
                </td>
                <td className="px-5 py-4">
                  <p className="line-clamp-2" title={item.institution}>{item.institution}</p>
                  <p className="mt-1 truncate text-xs text-muted-foreground" title={item.workspaceName}>
                    {item.workspaceName} · {formatDateTime(item.lastActiveAt)}
                  </p>
                </td>
                <td className="px-5 py-4">
                  <Badge variant={statusVariant(item.status)}>
                    {statusLabels[item.status]}
                  </Badge>
                </td>
                <td className="px-5 py-4">
                  <div className="flex flex-col items-stretch gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onView(item)}
                    >
                      <Eye />
                      Voir
                    </Button>
                    {canRequestUpdate ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onRequest(item)}
                      >
                        <UserRoundCog />
                        Demander une modification
                      </Button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="divide-y xl:hidden">
        {users.map((item) => (
          <article key={item.id} className="space-y-4 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0" title={`${item.name} · ${item.role}`}>
                <AvatarDisplay name={item.name} subtitle={item.role} />
              </div>
              <Badge variant={statusVariant(item.status)}>
                {statusLabels[item.status]}
              </Badge>
            </div>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">Institution</dt>
                <dd className="mt-1 break-words font-medium">{item.institution}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">Type de profil</dt>
                <dd className="mt-1 font-medium">{profileLabels[item.profileType]}</dd>
              </div>
              <div className="min-w-0 sm:col-span-2">
                <dt className="text-xs text-muted-foreground">Espace et activité récente</dt>
                <dd className="mt-1 break-words">{item.workspaceName} · {formatDateTime(item.lastActiveAt)}</dd>
              </div>
            </dl>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => onView(item)}
              >
                <Eye />
                Voir
              </Button>
              {canRequestUpdate ? (
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() => onRequest(item)}
                >
                  Demander une modification
                </Button>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </Card>
  );
}

function UserDetailsDialog({
  user,
  canReadPrivate,
  onOpenChange,
}: {
  user: AdminUserRecord | null;
  canReadPrivate: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={Boolean(user)} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        {user ? (
          <>
            <DialogHeader>
              <DialogTitle>{user.name}</DialogTitle>
              <DialogDescription>{user.publicSummary}</DialogDescription>
            </DialogHeader>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <Detail label="Type de profil" value={profileLabels[user.profileType]} />
              <Detail label="Rôle" value={user.role} />
              <Detail label="Institution" value={user.institution} />
              <Detail label="Espace" value={user.workspaceName} />
              <Detail label="Inscription" value={formatDateTime(user.joinedAt)} />
              <Detail label="Dernière activité" value={formatDateTime(user.lastActiveAt)} />
              {user.teacherScope ? (
                <Detail label="Périmètre pédagogique" value={user.teacherScope} />
              ) : null}
              {user.studentGroups?.length ? (
                <Detail
                  label="Groupes autorisés"
                  value={user.studentGroups.join(", ")}
                />
              ) : null}
            </dl>
            <Card className="mt-5 border-warning/25 bg-warning/5">
              <CardHeader>
                <div className="flex items-center justify-between gap-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <LockKeyhole className="size-4" />
                    Informations sensibles
                  </CardTitle>
                  <Badge variant="warning">Lecture seule</Badge>
                </div>
              </CardHeader>
              <CardContent>
                {canReadPrivate ? (
                  user.privateDocuments.length ? (
                    <ul className="space-y-2">
                      {user.privateDocuments.map((document) => (
                        <li
                          key={document.id}
                          className="flex items-center justify-between rounded-xl border bg-card p-3 text-sm"
                        >
                          <span>{document.name}</span>
                          <Badge variant="outline">{document.status === "VERIFIED" ? "Vérifié" : document.status === "REVISION_REQUIRED" ? "Révision demandée" : "En attente"}</Badge>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Aucun document privé n’est requis pour ce profil.
                    </p>
                  )
                ) : (
                  <p className="text-sm leading-6 text-muted-foreground">
                    Ces éléments sont hors de votre périmètre. Seul le Super Admin peut les consulter lorsque la vérification l’exige.
                  </p>
                )}
              </CardContent>
            </Card>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function RequestsPanel({
  requests,
  canReview,
  onReview,
}: {
  requests: readonly UserUpdateRequest[];
  canReview: boolean;
  onReview: (item: UserUpdateRequest, approved: boolean) => void;
}) {
  return requests.length ? (
    <div className="space-y-3">
      {requests.map((item) => (
        <Card key={item.id}>
          <CardContent className="flex flex-col gap-4 p-5 lg:flex-row lg:items-start">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
              <FileClock className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-semibold">{item.targetUserName}</h2>
                <Badge
                  variant={item.status === "PENDING"
                    ? "warning"
                    : item.status === "APPROVED"
                      ? "success"
                      : "destructive"}
                >
                  {item.status === "PENDING" ? "En attente" : item.status === "APPROVED" ? "Approuvée" : "Rejetée"}
                </Badge>
              </div>
              <p className="mt-2 text-sm">
                <span className="font-medium">{item.field}</span> : {item.previousValue} → {item.proposedValue}
              </p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {item.justification}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Demandé par {item.requestedByName} · {formatDateTime(item.createdAt)}
              </p>
            </div>
            {canReview && item.status === "PENDING" ? (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onReview(item, false)}
                >
                  <XCircle />
                  Rejeter
                </Button>
                <Button size="sm" onClick={() => onReview(item, true)}>
                  <CheckCheck />
                  Approuver
                </Button>
              </div>
            ) : null}
          </CardContent>
        </Card>
      ))}
    </div>
  ) : (
    <EmptyState
      icon={FileClock}
      title="Aucune demande"
      description="Les demandes de modification des utilisateurs apparaîtront ici."
    />
  );
}

function Summary({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: typeof Users;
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

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly (readonly [string, string])[];
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label={label}
      className="h-10 min-w-0 rounded-lg border border-input bg-card px-3 text-sm"
    >
      <option value="ALL">{label} : tous</option>
      {options.map(([optionValue, optionLabel]) => (
        <option key={optionValue} value={optionValue}>
          {optionLabel}
        </option>
      ))}
    </select>
  );
}

function Field({
  label,
  id,
  children,
}: {
  label: string;
  id: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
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

