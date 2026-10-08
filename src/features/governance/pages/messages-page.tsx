import { Mail, Plus, Send } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { useAuth } from "@/features/authentication/use-auth";
import type { MessagePriority } from "@/features/governance/types";
import { governanceService } from "@/services/governance/governance.service";
import { userService } from "@/services/users/user.service";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { notifySuccess } from "@/shared/components/feedback/notifications";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Badge } from "@/shared/components/ui/badge";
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

export function MessagesPage() {
  const { session, activeMembership } = useAuth();
  const [composeOpen, setComposeOpen] = useState(false);
  const [, setVersion] = useState(0);

  useEffect(() => {
    const refresh = () => setVersion((value) => value + 1);
    window.addEventListener("heritia:governance-updated", refresh);
    return () => window.removeEventListener("heritia:governance-updated", refresh);
  }, []);

  if (!session || !activeMembership) return null;
  const currentSession = session;
  const currentMembership = activeMembership;
  const workspaceIds = currentSession.user.memberships.map(({ workspace }) => workspace.id);
  const messages = governanceService.listMessages(currentSession.user.id, workspaceIds);
  const recipients = userService.list().filter((item) => {
    if (item.id === currentSession.user.id) return false;
    if (currentMembership.workspace.type === "HERITIA") return true;
    return item.workspaceId === currentMembership.workspace.id
      || item.profileType === "HERITIA_ADMIN";
  });

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const recipientId = String(form.get("recipientId") ?? "");
    const recipient = recipients.find((item) => item.id === recipientId);
    if (!recipient) return;
    governanceService.sendMessage({
      senderId: currentSession.user.id,
      senderName: currentSession.user.name,
      recipientId,
      recipientName: recipient.name,
      subject: String(form.get("subject") ?? ""),
      body: String(form.get("body") ?? ""),
      relatedResource: String(form.get("relatedResource") ?? "") || undefined,
      workspaceId: currentMembership.workspace.id,
      workspaceName: currentMembership.workspace.name,
      priority: String(form.get("priority")) as MessagePriority,
    });
    setComposeOpen(false);
    notifySuccess("Message administratif envoyé");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Communication interne"
        title="Messages"
        description="Messages administratifs liés à votre espace et à ses circuits, sans discussion en temps réel."
        actions={(
          <Button onClick={() => setComposeOpen(true)}>
            <Plus />
            Nouveau message
          </Button>
        )}
      />

      {messages.length ? (
        <div className="space-y-3">
          {messages.map((item) => (
            <Card key={item.id}>
              <CardContent className="flex gap-4 p-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                  <Mail className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{item.subject}</p>
                    <Badge variant={item.priority === "URGENT" ? "destructive" : item.priority === "HIGH" ? "warning" : "outline"}>
                      {item.priority === "URGENT" ? "Urgente" : item.priority === "HIGH" ? "Haute" : "Normale"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {item.senderName} → {item.recipientNames.join(", ")} · {formatDateTime(item.createdAt)}
                  </p>
                  <p className="mt-3 text-sm leading-6">{item.body}</p>
                  {item.relatedResource ? (
                    <p className="mt-2 text-xs text-primary">
                      Ressource : {item.relatedResource}
                    </p>
                  ) : null}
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
      )}

      <Dialog open={composeOpen} onOpenChange={setComposeOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nouveau message</DialogTitle>
            <DialogDescription>
              Le destinataire reçoit une notification et le message est ajouté à l’historique d’activité.
            </DialogDescription>
          </DialogHeader>
          <form className="mt-5 space-y-4" onSubmit={send}>
            <Field label="Destinataire" id="compose-recipient">
              <select
                id="compose-recipient"
                name="recipientId"
                className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"
                required
              >
                {recipients.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} · {item.role}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Objet" id="compose-subject">
              <Input id="compose-subject" name="subject" required />
            </Field>
            <Field label="Message" id="compose-body">
              <Textarea id="compose-body" name="body" required minLength={10} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Priorité" id="compose-priority">
                <select
                  id="compose-priority"
                  name="priority"
                  className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"
                  defaultValue="NORMAL"
                >
                  <option value="NORMAL">Normale</option>
                  <option value="HIGH">Haute</option>
                  <option value="URGENT">Urgente</option>
                </select>
              </Field>
              <Field label="Ressource associée" id="compose-resource">
                <Input id="compose-resource" name="relatedResource" />
              </Field>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setComposeOpen(false)}
              >
                Annuler
              </Button>
              <Button type="submit"><Send />Envoyer</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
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

