import { Archive, ArrowLeft, Flag, Inbox, Mail, MailOpen, Plus, Reply, Send } from "lucide-react";
import { type FormEvent, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/features/authentication/use-auth";
import type { AdministrativeMessage, MessagePriority } from "@/features/governance/types";
import { governanceService } from "@/services/governance/governance.service";
import { userService } from "@/services/users/user.service";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { notifyError, notifySuccess } from "@/shared/components/feedback/notifications";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import { formatDateTime } from "@/shared/utils/date";

type Folder = "inbox" | "sent" | "unread" | "important" | "archived";

const folders: readonly { id: Folder; label: string; icon: typeof Inbox }[] = [
  { id: "inbox", label: "Boîte de réception", icon: Inbox },
  { id: "sent", label: "Envoyés", icon: Send },
  { id: "unread", label: "Non lus", icon: MailOpen },
  { id: "important", label: "Importants", icon: Flag },
  { id: "archived", label: "Archivés", icon: Archive },
];

export function MessagesV2Page() {
  const { session, activeMembership } = useAuth();
  const [composeOpen, setComposeOpen] = useState(false);
  const [folder, setFolder] = useState<Folder>("inbox");
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const refresh = () => setVersion((value) => value + 1);
    window.addEventListener("heritia:governance-updated", refresh);
    return () => window.removeEventListener("heritia:governance-updated", refresh);
  }, []);

  const currentSession = session;
  const currentMembership = activeMembership;
  const workspaceIds = useMemo(
    () => currentSession?.user.memberships.map(({ workspace }) => workspace.id) ?? [],
    [currentSession],
  );
  const messages = useMemo(() => {
    // The service stores its demo data outside React; this token invalidates the snapshot after its update event.
    void version;
    return currentSession
      ? governanceService.listMessages(currentSession.user.id, workspaceIds)
      : [];
  }, [currentSession, version, workspaceIds]);
  const recipients = currentSession && currentMembership ? userService.list().filter((item) => {
    if (item.id === currentSession.user.id) return false;
    return currentMembership.workspace.type === "HERITIA" || item.workspaceId === currentMembership.workspace.id || item.profileType === "HERITIA_ADMIN";
  }) : [];

  if (!currentSession || !currentMembership) return null;
  const userId = currentSession.user.id;
  const userName = currentSession.user.name;
  const workspaceId = currentMembership.workspace.id;
  const workspaceName = currentMembership.workspace.name;
  const threads = groupThreads(messages);
  const visibleThreads = threads.filter((thread) => matchesFolder(thread, folder, userId));
  const selectedThread = threads.find((thread) => thread.id === selectedThreadId) ?? null;

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const recipientId = String(form.get("recipientId") ?? "");
    const recipient = recipients.find((item) => item.id === recipientId);
    if (!recipient) return;
    try {
      await governanceService.sendMessage({
        senderId: userId,
        senderName: userName,
        recipientId,
        recipientName: recipient.name,
        subject: String(form.get("subject") ?? "").trim(),
        body: String(form.get("body") ?? "").trim(),
        relatedResource: String(form.get("relatedResource") ?? "").trim() || undefined,
        workspaceId,
        workspaceName,
        priority: String(form.get("priority")) as MessagePriority,
      });
      setComposeOpen(false);
      notifySuccess("Message envoyé", "Le destinataire a reçu une notification et l’action a été ajoutée à l’historique.");
    } catch (error) {
      notifyError("Le message n'a pas été envoyé", error instanceof Error ? error.message : undefined);
    }
  }

  async function openThread(thread: MessageThread) {
    setSelectedThreadId(thread.id);
    try {
      await Promise.all(thread.messages
        .filter((item) => item.recipientIds.includes(userId) && !item.readAtBy[userId])
        .map((item) => governanceService.markMessageRead(item.id, userId)));
    } catch (error) {
      notifyError("La lecture du message n'a pas été enregistrée", error instanceof Error ? error.message : undefined);
    }
  }

  async function toggleImportant() {
    if (!selectedThread) return;
    try {
      await governanceService.toggleMessageImportant(selectedThread.messages[0].id, userId);
    } catch (error) {
      notifyError("Le marqueur important n'a pas été modifié", error instanceof Error ? error.message : undefined);
    }
  }

  async function toggleArchived() {
    if (!selectedThread) return;
    try {
      await governanceService.toggleMessageArchived(selectedThread.messages[0].id, userId);
    } catch (error) {
      notifyError("La conversation n'a pas été archivée", error instanceof Error ? error.message : undefined);
    }
  }

  async function replyToThread(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedThread) return;
    const form = new FormData(event.currentTarget);
    const last = selectedThread.messages[selectedThread.messages.length - 1];
    const recipientId = last.senderId === userId ? last.recipientIds[0] : last.senderId;
    const recipientName = last.senderId === userId ? last.recipientNames[0] : last.senderName;
    try {
      await governanceService.sendMessage({
        senderId: userId,
        senderName: userName,
        recipientId,
        recipientName,
        subject: last.subject.startsWith("Réponse :") ? last.subject : `Réponse : ${last.subject}`,
        body: String(form.get("reply") ?? "").trim(),
        relatedResource: last.relatedResource,
        workspaceId: last.workspaceId,
        workspaceName: last.workspaceName,
        priority: last.priority,
        threadId: selectedThread.id,
        parentMessageId: last.id,
      });
      event.currentTarget.reset();
      notifySuccess("Réponse envoyée");
    } catch (error) {
      notifyError("La réponse n'a pas été envoyée", error instanceof Error ? error.message : undefined);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Communication interne" title="Messagerie" description="Échanges administratifs rattachés aux espaces de travail et aux circuits de validation, avec notifications et traçabilité." actions={<Button onClick={() => setComposeOpen(true)}><Plus />Nouveau message</Button>} />
      <div className="grid min-h-[620px] overflow-hidden rounded-2xl border bg-card md:grid-cols-[220px_minmax(250px,0.85fr)_minmax(0,1.45fr)]">
        <nav className={`${selectedThread ? "hidden md:block" : "block"} border-b p-3 md:border-r md:border-b-0`} aria-label="Dossiers de messagerie">
          <div className="sidebar-scroll flex gap-2 overflow-x-auto md:flex-col">{folders.map(({ id, label, icon: Icon }) => { const count = countFolder(threads, id, userId); return <button key={id} type="button" onClick={() => { setFolder(id); setSelectedThreadId(null); }} className={`inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${folder === id ? "bg-earth-soft text-earth-deep" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}><Icon className="size-4" /><span>{label}</span>{count ? <span className="ml-auto rounded-full bg-muted px-1.5 py-0.5 text-[10px]">{count}</span> : null}</button>; })}</div>
        </nav>

        <section className={`${selectedThread ? "hidden md:block" : "block"} min-w-0 border-r`} aria-label={`Messages — ${folders.find((item) => item.id === folder)?.label}`}>
          <div className="border-b px-4 py-3"><h2 className="whitespace-nowrap font-semibold">{folders.find((item) => item.id === folder)?.label}</h2><p className="mt-1 text-xs text-muted-foreground">{visibleThreads.length} conversation{visibleThreads.length > 1 ? "s" : ""}</p></div>
          <div className="max-h-[560px] overflow-y-auto">{visibleThreads.length ? visibleThreads.map((thread) => <ThreadRow key={thread.id} thread={thread} userId={userId} selected={selectedThreadId === thread.id} onSelect={() => void openThread(thread)} />) : <EmptyState icon={Mail} title="Aucun message" description="Les conversations correspondant à ce dossier apparaîtront ici." compact className="m-4" />}</div>
        </section>

        <section className={`${selectedThread ? "flex" : "hidden md:flex"} min-w-0 flex-col`} aria-label="Conversation">
          {selectedThread ? <Conversation thread={selectedThread} userId={userId} onBack={() => setSelectedThreadId(null)} onReply={replyToThread} onImportant={() => void toggleImportant()} onArchive={() => void toggleArchived()} /> : <div className="grid flex-1 place-items-center p-8 text-center"><div><span className="mx-auto grid size-12 place-items-center rounded-xl bg-earth-soft text-earth-deep"><Mail className="size-5" /></span><p className="mt-4 font-semibold">Sélectionnez une conversation</p><p className="mt-1 max-w-sm leading-6 text-muted-foreground">Le fil complet, les destinataires et les actions apparaîtront ici.</p></div></div>}
        </section>
      </div>

      <Dialog open={composeOpen} onOpenChange={setComposeOpen}><DialogContent><DialogHeader><DialogTitle>Nouveau message</DialogTitle><DialogDescription>Le destinataire recevra une notification et l’envoi sera ajouté à l’historique d’activité.</DialogDescription></DialogHeader><form className="mt-5 space-y-4" onSubmit={sendMessage}><Field label="Destinataire" id="compose-recipient"><select id="compose-recipient" name="recipientId" className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm" required>{recipients.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.role}</option>)}</select></Field><Field label="Objet" id="compose-subject"><Input id="compose-subject" name="subject" required /></Field><Field label="Message" id="compose-body"><Textarea id="compose-body" name="body" required minLength={10} className="min-h-32" /></Field><div className="grid gap-4 sm:grid-cols-2"><Field label="Priorité" id="compose-priority"><select id="compose-priority" name="priority" className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm" defaultValue="NORMAL"><option value="NORMAL">Normale</option><option value="HIGH">Haute</option><option value="URGENT">Urgente</option></select></Field><Field label="Ressource associée" id="compose-resource"><Input id="compose-resource" name="relatedResource" /></Field></div><DialogFooter><Button type="button" variant="outline" onClick={() => setComposeOpen(false)}>Annuler</Button><Button type="submit"><Send />Envoyer</Button></DialogFooter></form></DialogContent></Dialog>
    </div>
  );
}

interface MessageThread { id: string; messages: readonly AdministrativeMessage[]; latest: AdministrativeMessage; }

function groupThreads(messages: readonly AdministrativeMessage[]): readonly MessageThread[] {
  const groups = new Map<string, AdministrativeMessage[]>();
  messages.forEach((message) => { const id = message.threadId || message.id; groups.set(id, [...(groups.get(id) ?? []), message]); });
  return [...groups.entries()].map(([id, items]) => { const sorted = [...items].sort((a, b) => a.createdAt.localeCompare(b.createdAt)); return { id, messages: sorted, latest: sorted[sorted.length - 1] }; }).sort((a, b) => b.latest.createdAt.localeCompare(a.latest.createdAt));
}

function matchesFolder(thread: MessageThread, folder: Folder, userId: string) {
  const archived = thread.messages.some((item) => (item.archivedBy ?? []).includes(userId));
  if (folder === "archived") return archived;
  if (archived) return false;
  if (folder === "sent") return thread.messages.some((item) => item.senderId === userId);
  if (folder === "unread") return thread.messages.some((item) => item.recipientIds.includes(userId) && !item.readAtBy[userId]);
  if (folder === "important") return thread.messages.some((item) => (item.importantBy ?? []).includes(userId));
  return thread.latest.recipientIds.includes(userId) || thread.messages.some((item) => item.recipientIds.includes(userId));
}

function countFolder(threads: readonly MessageThread[], folder: Folder, userId: string) { return threads.filter((thread) => matchesFolder(thread, folder, userId)).length; }

function ThreadRow({ thread, userId, selected, onSelect }: { thread: MessageThread; userId: string; selected: boolean; onSelect: () => void }) {
  const unread = thread.messages.some((item) => item.recipientIds.includes(userId) && !item.readAtBy[userId]);
  const important = thread.messages.some((item) => (item.importantBy ?? []).includes(userId));
  const correspondent = thread.latest.senderId === userId ? thread.latest.recipientNames.join(", ") : thread.latest.senderName;
  return <button type="button" onClick={onSelect} className={`w-full border-b px-4 py-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${selected ? "bg-earth-soft" : "hover:bg-muted/55"}`}><div className="flex items-start gap-3"><span className={`mt-1 size-2 shrink-0 rounded-full ${unread ? "bg-primary" : "bg-transparent"}`} aria-label={unread ? "Non lu" : "Lu"} /><div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-2"><p className={`truncate text-sm ${unread ? "font-bold" : "font-semibold"}`} title={correspondent}>{correspondent}</p><span className="shrink-0 text-[10px] text-muted-foreground">{formatDateTime(thread.latest.createdAt)}</span></div><div className="mt-1 flex items-center gap-1.5"><p className="truncate text-sm font-medium" title={thread.latest.subject}>{thread.latest.subject}</p>{important ? <Flag className="size-3.5 shrink-0 fill-current text-warning" aria-label="Important" /> : null}</div><p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">{thread.latest.body}</p></div></div></button>;
}

function Conversation({ thread, userId, onBack, onReply, onImportant, onArchive }: { thread: MessageThread; userId: string; onBack: () => void; onReply: (event: FormEvent<HTMLFormElement>) => void; onImportant: () => void; onArchive: () => void }) {
  const root = thread.messages[0];
  const important = thread.messages.some((item) => (item.importantBy ?? []).includes(userId));
  return <><header className="flex items-start gap-3 border-b p-4"><Button variant="ghost" size="icon" className="md:hidden" onClick={onBack} aria-label="Revenir à la liste"><ArrowLeft /></Button><div className="min-w-0 flex-1"><h2 className="font-semibold">{root.subject}</h2><p className="mt-1 text-xs text-muted-foreground">{root.workspaceName}{root.relatedResource ? ` · ${root.relatedResource}` : ""}</p></div><Button variant="ghost" size="icon" onClick={onImportant} aria-label={important ? "Retirer des messages importants" : "Marquer comme important"}><Flag className={important ? "fill-current text-warning" : ""} /></Button><Button variant="ghost" size="icon" onClick={onArchive} aria-label="Archiver la conversation"><Archive /></Button></header><div className="flex-1 space-y-4 overflow-y-auto bg-muted/25 p-4 sm:p-5">{thread.messages.map((message) => { const sent = message.senderId === userId; const parent = message.parentMessageId ? thread.messages.find((item) => item.id === message.parentMessageId) : null; return <article key={message.id} className={`flex ${sent ? "justify-end" : "justify-start"}`}><div className={`max-w-[92%] rounded-xl border p-4 sm:max-w-[78%] ${sent ? "border-earth/25 bg-earth-soft text-foreground" : "bg-card"}`}><div className="flex flex-wrap items-center gap-2"><p className="text-sm font-semibold">{sent ? "Vous" : message.senderName}</p><Badge variant={message.priority === "URGENT" ? "destructive" : message.priority === "HIGH" ? "warning" : "outline"}>{message.priority === "URGENT" ? "Urgente" : message.priority === "HIGH" ? "Haute" : "Normale"}</Badge></div>{parent ? <div className="mt-3 border-l-2 border-earth/35 pl-3 text-xs text-muted-foreground"><p className="font-semibold text-foreground">En réponse à</p><p className="mt-1 line-clamp-2">{parent.body}</p></div> : null}<p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6">{message.body}</p><p className="mt-3 text-[10px] text-muted-foreground">{formatDateTime(message.createdAt)} · {sent ? `À ${message.recipientNames.join(", ")}` : `De ${message.senderName}`}</p></div></article>; })}</div><form className="border-t p-4" onSubmit={onReply}><Label htmlFor="thread-reply" className="sr-only">Répondre</Label><div className="flex flex-col gap-2 sm:flex-row sm:items-end"><Textarea id="thread-reply" name="reply" required minLength={2} placeholder="Écrire une réponse…" className="min-h-20 resize-none sm:min-h-11" /><Button type="submit" className="w-full sm:w-auto"><Reply />Répondre</Button></div></form></>;
}

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) { return <div className="space-y-2"><Label htmlFor={id}>{label}</Label>{children}</div>; }
