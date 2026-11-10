import {
  Activity,
  CheckCircle2,
  ClipboardList,
  Crown,
  Mail,
  Plus,
  Send,
  ShieldCheck,
  UserCog,
} from "lucide-react";
import {
  type FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "@/features/authentication/use-auth";
import {
  formatActivityMetadata,
  getActivityActionLabel,
} from "@/features/audit/activity-labels";
import type {
  AdministrativeMessage,
  Assignment,
  AssignmentPriority,
  AssignmentStatus,
  MessagePriority,
} from "@/features/governance/types";
import { demoAccounts } from "@/mocks/demo-accounts.mock";
import { activityService } from "@/services/activity/activity.service";
import { governanceService } from "@/services/governance/governance.service";
import { userService } from "@/services/users/user.service";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { notifyError, notifySuccess } from "@/shared/components/feedback/notifications";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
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

type GovernanceView = "assignments" | "messages" | "activity" | "admins";

const views: readonly {
  id: GovernanceView;
  label: string;
  icon: typeof Activity;
}[] = [
  { id: "assignments", label: "Missions", icon: ClipboardList },
  { id: "messages", label: "Messages", icon: Mail },
  { id: "activity", label: "Historique d’activité", icon: Activity },
  { id: "admins", label: "Administrateurs", icon: UserCog },
];

const priorityLabels: Record<AssignmentPriority | MessagePriority, string> = {
  LOW: "Faible",
  NORMAL: "Normale",
  HIGH: "Haute",
  URGENT: "Urgente",
};

const assignmentStatusLabels: Record<AssignmentStatus, string> = {
  ASSIGNED: "Attribuée",
  IN_PROGRESS: "En cours",
  COMPLETED: "Terminée",
  CANCELLED: "Annulée",
};

export function GovernancePage() {
  const { session, activeMembership } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [assignmentOpen, setAssignmentOpen] = useState(false);
  const [messageOpen, setMessageOpen] = useState(false);
  const [, setVersion] = useState(0);

  useEffect(() => {
    const refresh = () => setVersion((value) => value + 1);
    window.addEventListener("heritia:governance-updated", refresh);
    window.addEventListener("heritia:activity-updated", refresh);
    return () => {
      window.removeEventListener("heritia:governance-updated", refresh);
      window.removeEventListener("heritia:activity-updated", refresh);
    };
  }, []);

  const view = (searchParams.get("view") as GovernanceView | null)
    ?? "assignments";
  const centralAdmins = useMemo(() => demoAccounts
    .filter(({ user }) => user.memberships.some(
      ({ workspace }) => workspace.type === "HERITIA",
    ))
    .map(({ user }) => user), []);

  if (!session || !activeMembership) return null;
  const currentSession = session;
  const currentMembership = activeMembership;
  const canManage = activeMembership.permissions.includes("governance.manage");
  const assignments = governanceService.listAssignments(
    currentSession.user.id,
    canManage,
  );
  const workspaceIds = currentSession.user.memberships.map(({ workspace }) => workspace.id);
  const messages = governanceService.listMessages(
    currentSession.user.id,
    workspaceIds,
  );
  const activities = activityService.list(
    canManage ? undefined : workspaceIds,
  );
  const messageRecipients = userService.list()
    .filter((item) => item.id !== session.user.id);

  async function createAssignment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const assigneeId = String(form.get("assigneeId") ?? "");
    const assignee = centralAdmins.find((item) => item.id === assigneeId);
    if (!assignee) return;
    try {
      await governanceService.createAssignment({
        title: String(form.get("title") ?? ""),
        description: String(form.get("description") ?? ""),
        authorId: currentSession.user.id,
        authorName: currentSession.user.name,
        assigneeId: assignee.id,
        assigneeName: assignee.name,
        workspaceId: currentMembership.workspace.id,
        workspaceName: currentMembership.workspace.name,
        relatedResource: String(form.get("relatedResource") ?? "") || undefined,
        priority: String(form.get("priority")) as AssignmentPriority,
        dueAt: String(form.get("dueAt") ?? "") || undefined,
      });
      setAssignmentOpen(false);
      notifySuccess(
        "Mission créée",
        "Le message, la notification et l’événement d’historique ont été générés.",
      );
    } catch (error) {
      notifyError("La mission n'a pas été créée", error instanceof Error ? error.message : undefined);
    }
  }

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const recipientId = String(form.get("recipientId") ?? "");
    const recipient = messageRecipients.find((item) => item.id === recipientId);
    if (!recipient) return;
    try {
      await governanceService.sendMessage({
        senderId: currentSession.user.id,
        senderName: currentSession.user.name,
        recipientId: recipient.id,
        recipientName: recipient.name,
        subject: String(form.get("subject") ?? ""),
        body: String(form.get("body") ?? ""),
        relatedResource: String(form.get("relatedResource") ?? "") || undefined,
        workspaceId: currentMembership.workspace.id,
        workspaceName: currentMembership.workspace.name,
        priority: String(form.get("priority")) as MessagePriority,
      });
      setMessageOpen(false);
      notifySuccess("Message envoyé");
    } catch (error) {
      notifyError("Le message n'a pas été envoyé", error instanceof Error ? error.message : undefined);
    }
  }

  async function updateAssignmentStatus(item: Assignment, status: AssignmentStatus) {
    try {
      await governanceService.updateAssignmentStatus(
        item.id,
        status,
        { id: currentSession.user.id, name: currentSession.user.name },
      );
      notifySuccess("Statut de la mission mis à jour");
    } catch (error) {
      notifyError("Le statut n'a pas été mis à jour", error instanceof Error ? error.message : undefined);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Gouvernance centrale"
        title="Gouvernance HERITIA"
        description="Le Super Admin contrôle la plateforme. Les administrateurs HERITIA agissent selon des permissions, périmètres et missions délégués, sous validation centrale traçable."
        actions={view === "assignments" && canManage ? (
          <Button onClick={() => setAssignmentOpen(true)}>
            <Plus />
            Créer une mission
          </Button>
        ) : view === "messages" ? (
          <Button onClick={() => setMessageOpen(true)}>
            <Send />
            Nouveau message
          </Button>
        ) : undefined}
      />

      <ArchitectureSummary />

      <nav
        className="flex gap-2 overflow-x-auto rounded-xl border bg-card p-2"
        aria-label="Sections de gouvernance"
      >
        {views.map(({ id, label, icon: Icon }) => (
          <Button
            key={id}
            variant={view === id ? "secondary" : "ghost"}
            onClick={() => setSearchParams({ view: id })}
          >
            <Icon />
            {label}
          </Button>
        ))}
      </nav>

      {view === "assignments" ? (
        <AssignmentsView
          items={assignments}
          currentUserId={session.user.id}
          onStatus={updateAssignmentStatus}
        />
      ) : null}
      {view === "messages" ? <MessagesView items={messages} /> : null}
      {view === "activity" ? (
        <ActivityView items={activities.slice(0, 40)} />
      ) : null}
      {view === "admins" ? (
        <AdminsView users={centralAdmins} canManage={canManage} />
      ) : null}

      <Dialog open={assignmentOpen} onOpenChange={setAssignmentOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Créer une mission</DialogTitle>
            <DialogDescription>
              La création d’une mission génère automatiquement un message, une notification et une entrée dans l’historique.
            </DialogDescription>
          </DialogHeader>
          <form className="mt-5 space-y-4" onSubmit={createAssignment}>
            <Field label="Administrateur HERITIA" id="assignment-admin">
              <select
                id="assignment-admin"
                name="assigneeId"
                className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"
                required
              >
                {centralAdmins
                  .filter((item) => item.id !== session.user.id)
                  .map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} · {item.title}
                    </option>
                  ))}
              </select>
            </Field>
            <Field label="Mission" id="assignment-title">
              <Input id="assignment-title" name="title" required />
            </Field>
            <Field label="Description" id="assignment-description">
              <Textarea
                id="assignment-description"
                name="description"
                required
                minLength={20}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Priorité" id="assignment-priority">
                <select
                  id="assignment-priority"
                  name="priority"
                  className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"
                  defaultValue="NORMAL"
                >
                  <option value="LOW">Faible</option>
                  <option value="NORMAL">Normale</option>
                  <option value="HIGH">Haute</option>
                  <option value="URGENT">Urgente</option>
                </select>
              </Field>
              <Field label="Échéance" id="assignment-due">
                <Input id="assignment-due" name="dueAt" type="datetime-local" />
              </Field>
            </div>
            <Field label="Ressource associée" id="assignment-resource">
              <Input id="assignment-resource" name="relatedResource" />
            </Field>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAssignmentOpen(false)}
              >
                Annuler
              </Button>
              <Button type="submit">Attribuer</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={messageOpen} onOpenChange={setMessageOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nouveau message administratif</DialogTitle>
            <DialogDescription>
              Messagerie interne simulée sans discussion en temps réel.
            </DialogDescription>
          </DialogHeader>
          <form className="mt-5 space-y-4" onSubmit={sendMessage}>
            <Field label="Destinataire" id="message-recipient">
              <select
                id="message-recipient"
                name="recipientId"
                className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"
                required
              >
                {messageRecipients.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} · {item.role}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Objet" id="message-subject">
              <Input id="message-subject" name="subject" required />
            </Field>
            <Field label="Message" id="message-body">
              <Textarea id="message-body" name="body" required minLength={10} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Priorité" id="message-priority">
                <select
                  id="message-priority"
                  name="priority"
                  className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"
                  defaultValue="NORMAL"
                >
                  <option value="NORMAL">Normale</option>
                  <option value="HIGH">Haute</option>
                  <option value="URGENT">Urgente</option>
                </select>
              </Field>
              <Field label="Ressource associée" id="message-resource">
                <Input id="message-resource" name="relatedResource" />
              </Field>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setMessageOpen(false)}
              >
                Annuler
              </Button>
              <Button type="submit">Envoyer</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ArchitectureSummary() {
  return (
    <Card className="border-primary/20 bg-secondary/20">
      <CardContent className="p-5 sm:p-6">
        <div className="grid gap-4 lg:grid-cols-[1fr_auto_1fr] lg:items-center">
          <div className="grid gap-3 sm:grid-cols-2">
            <AuthorityCard
              icon={Crown}
              title="Super Admin"
              text="Contrôle global, délégation et sécurité."
            />
            <AuthorityCard
              icon={UserCog}
              title="HERITIA Admin"
              text="Permissions, périmètres et missions délégués."
            />
          </div>
          <div className="hidden text-primary lg:block">→</div>
          <div className="rounded-xl border border-primary/20 bg-card p-4">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary">
                <ShieldCheck className="size-5" />
              </span>
              <div>
                <p className="font-semibold">Validation centrale HERITIA</p>
                <p className="text-xs text-muted-foreground">
                  Les institutions, experts et communautés soumettent ; HERITIA valide et publie officiellement.
                </p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function AuthorityCard({
  icon: Icon,
  title,
  text,
}: {
  icon: typeof Crown;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <Icon className="size-5 text-primary" />
      <p className="mt-3 font-semibold">{title}</p>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">{text}</p>
    </div>
  );
}

function AssignmentsView({
  items,
  currentUserId,
  onStatus,
}: {
  items: readonly Assignment[];
  currentUserId: string;
  onStatus: (item: Assignment, status: AssignmentStatus) => void;
}) {
  return items.length ? (
    <div className="grid gap-4 xl:grid-cols-2">
      {items.map((item) => (
        <Card key={item.id}>
          <CardHeader>
            <div className="flex items-start justify-between gap-3">
              <div>
                <CardTitle className="text-base">{item.title}</CardTitle>
                <CardDescription className="mt-1">
                  {item.authorName} → {item.assigneeName}
                </CardDescription>
              </div>
              <Badge variant={item.priority === "URGENT" ? "destructive" : item.priority === "HIGH" ? "warning" : "outline"}>
                {priorityLabels[item.priority]}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm leading-6 text-muted-foreground">
              {item.description}
            </p>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <Badge variant="primary">{assignmentStatusLabels[item.status]}</Badge>
              {item.relatedResource ? <span>{item.relatedResource}</span> : null}
              {item.dueAt ? <span>Échéance : {formatDateTime(item.dueAt)}</span> : null}
            </div>
            {item.assigneeId === currentUserId ? (
              <div className="flex gap-2">
                {item.status === "ASSIGNED" ? (
                  <Button
                    size="sm"
                    onClick={() => onStatus(item, "IN_PROGRESS")}
                  >
                    Commencer
                  </Button>
                ) : null}
                {item.status === "IN_PROGRESS" ? (
                  <Button
                    size="sm"
                    onClick={() => onStatus(item, "COMPLETED")}
                  >
                    <CheckCircle2 />
                    Terminer
                  </Button>
                ) : null}
              </div>
            ) : null}
          </CardContent>
        </Card>
      ))}
    </div>
  ) : (
    <EmptyState
      icon={ClipboardList}
      title="Aucune mission"
      description="Les missions attribuées apparaîtront ici."
    />
  );
}

function MessagesView({ items }: { items: readonly AdministrativeMessage[] }) {
  return items.length ? (
    <div className="space-y-3">
      {items.map((item) => (
        <Card key={item.id}>
          <CardContent className="flex gap-4 p-5">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
              <Mail className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold">{item.subject}</p>
                <Badge variant={item.priority === "URGENT" ? "destructive" : item.priority === "HIGH" ? "warning" : "outline"}>
                  {priorityLabels[item.priority]}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {item.senderName} → {item.recipientNames.join(", ")} · {formatDateTime(item.createdAt)}
              </p>
              <p className="mt-3 text-sm leading-6">{item.body}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  ) : (
    <EmptyState
      icon={Mail}
      title="Aucun message"
      description="Les messages administratifs apparaîtront ici."
    />
  );
}

function ActivityView({
  items,
}: {
  items: ReturnType<typeof activityService.list>;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Historique exploitable</CardTitle>
        <CardDescription>
          Acteur, ressource, espace et métadonnées pour chaque action.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ol className="relative ml-2 space-y-5 border-l pl-6">
          {items.map((item) => (
            <li key={item.id} className="relative">
              <span className="absolute -left-[2.05rem] grid size-4 place-items-center rounded-full bg-card text-primary ring-4 ring-card">
                <CheckCircle2 className="size-4" />
              </span>
              <p className="text-sm font-semibold">
                {getActivityActionLabel(item.action)}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {item.resourceLabel} · {item.actorName}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {item.workspaceName} · {formatDateTime(item.timestamp)}
              </p>
              {Object.keys(item.metadata).length ? (
                <p className="mt-2 rounded-lg bg-muted p-3 text-xs leading-5 text-muted-foreground">
                  {formatActivityMetadata(item.metadata)}
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}

function AdminsView({
  users,
  canManage,
}: {
  users: readonly (typeof demoAccounts)[number]["user"][];
  canManage: boolean;
}) {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {users.map((user) => {
        const membership = user.memberships.find(
          ({ workspace }) => workspace.type === "HERITIA",
        );
        const isSuper = membership?.roles.some(
          ({ id }) => id === "heritia-super-admin",
        );
        return (
          <Card key={user.id}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{user.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {user.title}
                  </p>
                </div>
                <Badge variant={isSuper ? "primary" : "info"}>
                  {isSuper ? "Super Admin" : "HERITIA Admin"}
                </Badge>
              </div>
              <div className="mt-4 rounded-xl border p-4">
                <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Autorité effective
                </p>
                <p className="mt-2 text-sm leading-6">
                  {membership?.permissions.length ?? 0} permissions · périmètre : {membership?.workspace.scope}
                </p>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                {canManage
                  ? "Le Super Admin peut ajuster les permissions, les périmètres et les missions."
                  : "Vos permissions sont attribuées et ne peuvent pas être modifiées ici."}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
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

