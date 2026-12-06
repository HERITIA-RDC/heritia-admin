import {
  Bell,
  Building2,
  KeyRound,
  LockKeyhole,
  Save,
  ShieldCheck,
  UserPlus,
  UserRound,
  Users,
} from "lucide-react";
import { type FormEvent, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/features/authentication/use-auth";
import { governanceService } from "@/services/governance/governance.service";
import { institutionService } from "@/services/institutions/institution.service";
import { storageService } from "@/services/storage/storage.service";
import { userService } from "@/services/users/user.service";
import { notifySuccess } from "@/shared/components/feedback/notifications";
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
import { Checkbox } from "@/shared/components/ui/checkbox";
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

interface SettingsData {
  publicEmail: string;
  phone: string;
  website: string;
  bio: string;
  address: string;
  registrationNumber: string;
  postalBox: string;
  foundedYear: string;
  notificationEmail: boolean;
  notificationWorkflow: boolean;
  notificationSecurity: boolean;
}

const statusLabels = {
  ACTIVE: "Actif",
  PENDING_VERIFICATION: "En attente de vérification",
  VERIFIED: "Vérifié",
  REVISION_REQUIRED: "Révision requise",
  SUSPENDED: "Suspendu",
} as const;

const rolePresets = {
  EDITOR: {
    label: "Éditeur de contenus",
    permissions: ["articles.read", "articles.create", "articles.update", "articles.submit"],
  },
  MEMBERS: {
    label: "Responsable des membres",
    permissions: ["users.read", "players.read", "messages.read", "messages.create"],
  },
  OPERATIONS: {
    label: "Administrateur opérationnel",
    permissions: [
      "users.read",
      "players.read",
      "articles.read",
      "articles.create",
      "articles.update",
      "articles.submit",
      "expeditions.read",
      "expeditions.update",
    ],
  },
} as const;

export function WorkspaceSettingsPage() {
  const { session, activeMembership, updateProfile, logout } = useAuth();
  const [section, setSection] = useState("profile");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [, setVersion] = useState(0);

  useEffect(() => {
    const refresh = () => setVersion((value) => value + 1);
    window.addEventListener("heritia:governance-updated", refresh);
    return () => window.removeEventListener("heritia:governance-updated", refresh);
  }, []);

  const allUsers = useMemo(() => userService.list(), []);

  if (!session || !activeMembership) return null;
  const currentSession = session;
  const currentMembership = activeMembership;
  const workspace = currentMembership.workspace;
  const storageKey = `settings:${currentSession.user.id}:${workspace.id}`;
  const institution = institutionService.list().find((item) => item.id === workspace.id);
  const initial = storageService.read<SettingsData>(storageKey) ?? {
    publicEmail: institution?.publicEmail ?? `${workspace.id}@example.invalid`,
    phone: institution?.phone ?? "+243 000 000 000",
    website: institution?.website ?? "https://example.invalid",
    bio: institution?.description
      ?? "Profil de démonstration utilisé pour tester les informations publiques autorisées.",
    address: institution?.address ?? "République démocratique du Congo",
    registrationNumber: institution?.registrationNumber ?? "",
    postalBox: institution?.postalBox ?? "",
    foundedYear: institution ? String(institution.foundedYear) : "",
    notificationEmail: true,
    notificationWorkflow: true,
    notificationSecurity: true,
  };
  const isInstitution = ["SCHOOL", "UNIVERSITY", "MUSEUM", "NATIONAL_PARK"]
    .includes(workspace.type);
  const supportsAdmins = isInstitution || workspace.type === "COMMUNITY";
  const canManageAdmins = currentMembership.permissions.includes("internal-admins.manage");
  const internalAdmins = governanceService.listInternalAdmins(workspace.id);
  const availableUsers = allUsers.filter((item) => (
    item.id !== currentSession.user.id
    && !internalAdmins.some((admin) => admin.userId === item.id)
  ));

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const previous = storageService.read<SettingsData>(storageKey) ?? initial;
    const data: SettingsData = {
      publicEmail: String(form.get("publicEmail") ?? previous.publicEmail),
      phone: String(form.get("phone") ?? previous.phone),
      website: String(form.get("website") ?? previous.website),
      bio: String(form.get("bio") ?? previous.bio),
      address: String(form.get("address") ?? previous.address),
      registrationNumber: String(
        form.get("registrationNumber") ?? previous.registrationNumber,
      ),
      postalBox: String(form.get("postalBox") ?? previous.postalBox),
      foundedYear: String(form.get("foundedYear") ?? previous.foundedYear),
      notificationEmail: form.has("notificationEmail")
        ? form.get("notificationEmail") === "on"
        : previous.notificationEmail,
      notificationWorkflow: form.has("notificationWorkflow")
        ? form.get("notificationWorkflow") === "on"
        : previous.notificationWorkflow,
      notificationSecurity: form.has("notificationSecurity")
        ? form.get("notificationSecurity") === "on"
        : previous.notificationSecurity,
    };
    storageService.write(storageKey, data);
    updateProfile(
      String(form.get("name") ?? currentSession.user.name).trim(),
      String(form.get("title") ?? currentSession.user.title).trim(),
    );
    notifySuccess(
      "Paramètres enregistrés",
      "Les données publiques restent séparées des justificatifs privés.",
    );
  }

  function inviteAdmin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const user = availableUsers.find((item) => item.id === String(form.get("userId")));
    const preset = rolePresets[String(form.get("role")) as keyof typeof rolePresets];
    if (!user || !preset) return;
    governanceService.inviteInternalAdmin({
      userId: user.id,
      name: user.name,
      email: user.emailPublic ?? "Adresse privée non exposée",
      title: user.role,
      role: preset.label,
      workspaceId: workspace.id,
      workspaceName: workspace.name,
      scope: `${workspace.type.toLocaleLowerCase()}:${workspace.id}`,
      permissions: preset.permissions,
      actorId: currentSession.user.id,
      actorName: currentSession.user.name,
    });
    setInviteOpen(false);
    notifySuccess(
      "Invitation enregistrée",
      "Le compte existant a été notifié et l’action a été ajoutée à l’historique.",
    );
  }

  const sections = [
    ["profile", "Profil", UserRound],
    ...(isInstitution ? [["institution", "Institution", Building2] as const] : []),
    ...(supportsAdmins ? [["admins", "Administrateurs", Users] as const] : []),
    ["notifications", "Notifications", Bell],
    ["security", "Sécurité", LockKeyhole],
    ["private", "Informations sensibles", ShieldCheck],
  ] as const;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Compte et espace"
        title="Paramètres"
        description="Profil public, équipe interne, préférences et pièces privées sont gouvernés séparément."
      />

      <div className="grid gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
        <Card className="h-fit">
          <CardContent className="grid gap-1 p-3 sm:grid-cols-2 lg:grid-cols-1">
            {sections.map(([id, label, Icon]) => (
              <Button
                key={id}
                type="button"
                variant={section === id ? "secondary" : "ghost"}
                className="justify-start"
                onClick={() => setSection(id)}
              >
                <Icon />
                {label}
              </Button>
            ))}
          </CardContent>
        </Card>

        {section === "admins" ? (
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <CardTitle>Administrateurs internes</CardTitle>
                  <CardDescription>Rôles, scope et permissions restent attachés au workspace actif.</CardDescription>
                </div>
                {canManageAdmins ? <Button type="button" onClick={() => setInviteOpen(true)}><UserPlus />Inviter</Button> : null}
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {internalAdmins.length ? internalAdmins.map((admin) => (
                <article key={admin.id} className="rounded-xl border p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{admin.name}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{admin.title} · {admin.email}</p>
                    </div>
                    <Badge variant={admin.status === "ACTIVE" ? "success" : "warning"}>{admin.status === "ACTIVE" ? "Actif" : "Invité"}</Badge>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Badge variant="neutral">{admin.role}</Badge>
                    <Badge variant="outline">{admin.scope}</Badge>
                    <Badge variant="outline">{admin.permissions.length} permissions</Badge>
                  </div>
                </article>
              )) : (
                <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">Aucun administrateur interne n’est rattaché à ce workspace.</p>
              )}
            </CardContent>
          </Card>
        ) : (
          <form onSubmit={save}>
            {section === "profile" ? (
              <Card>
                <CardHeader>
                  <CardTitle>Profil utilisateur</CardTitle>
                  <CardDescription>Informations administratives et profil public autorisé.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Nom public" id="settings-name"><Input id="settings-name" name="name" defaultValue={currentSession.user.name} required /></Field>
                    <Field label="Titre ou domaine" id="settings-title"><Input id="settings-title" name="title" defaultValue={currentSession.user.title} required /></Field>
                  </div>
                  <Field label="Biographie ou description" id="settings-bio"><Textarea id="settings-bio" name="bio" defaultValue={initial.bio} className="min-h-28" /></Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="E-mail public" id="settings-email"><Input id="settings-email" name="publicEmail" type="email" defaultValue={initial.publicEmail} /></Field>
                    <Field label="Site professionnel" id="settings-website"><Input id="settings-website" name="website" type="url" defaultValue={initial.website} /></Field>
                  </div>
                  <SaveButton />
                </CardContent>
              </Card>
            ) : null}

            {section === "institution" ? (
              <Card>
                <CardHeader>
                  <CardTitle>Profil institutionnel</CardTitle>
                  <CardDescription>Champs du parcours HERITIA Web ; l’ancienneté est calculée automatiquement.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-muted/40 p-4">
                    <div><p className="text-xs text-muted-foreground">Institution active</p><p className="mt-1 font-semibold">{workspace.name}</p></div>
                    {initial.foundedYear ? <Badge variant="outline">{Math.max(0, new Date().getFullYear() - Number(initial.foundedYear))} ans d’ancienneté</Badge> : null}
                  </div>
                  <Field label="Adresse publique" id="settings-address"><Input id="settings-address" name="address" defaultValue={initial.address} /></Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Numéro d’enregistrement" id="settings-registration"><Input id="settings-registration" name="registrationNumber" defaultValue={initial.registrationNumber} /></Field>
                    <Field label="Boîte postale" id="settings-postal-box"><Input id="settings-postal-box" name="postalBox" defaultValue={initial.postalBox} /></Field>
                    <Field label="Téléphone public" id="settings-phone"><Input id="settings-phone" name="phone" defaultValue={initial.phone} /></Field>
                    <Field label="Année de création" id="settings-year"><Input id="settings-year" name="foundedYear" inputMode="numeric" min="1800" max={new Date().getFullYear()} defaultValue={initial.foundedYear} /></Field>
                  </div>
                  <SaveButton />
                </CardContent>
              </Card>
            ) : null}

            {section === "notifications" ? (
              <Card>
                <CardHeader><CardTitle>Préférences de notifications</CardTitle><CardDescription>Choisissez les événements utiles sans modifier l’historique.</CardDescription></CardHeader>
                <CardContent className="space-y-4">
                  <Preference id="notification-email" name="notificationEmail" label="Résumé par e-mail" description="Résumé lorsque le service de messagerie sera connecté." checked={initial.notificationEmail} />
                  <Preference id="notification-workflow" name="notificationWorkflow" label="Circuit des contributions" description="Soumission, révision, approbation, publication et rejet." checked={initial.notificationWorkflow} />
                  <Preference id="notification-security" name="notificationSecurity" label="Sécurité du compte" description="Sessions et actions sensibles." checked={initial.notificationSecurity} />
                  <SaveButton />
                </CardContent>
              </Card>
            ) : null}

            {section === "security" ? (
              <Card>
                <CardHeader><CardTitle>Sécurité</CardTitle><CardDescription>Préparation de l’interface ; aucune sécurité serveur n’est simulée.</CardDescription></CardHeader>
                <CardContent className="space-y-5">
                  <div className="rounded-xl border p-4"><p className="font-semibold">Session locale de démonstration</p><p className="mt-1 text-sm text-muted-foreground">L’API gérera les jetons, leur rotation, leur révocation et l’authentification forte.</p></div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Nouveau mot de passe fictif" id="settings-password"><Input id="settings-password" type="password" minLength={10} placeholder="Non enregistré" /></Field>
                    <Field label="Confirmation" id="settings-password-confirm"><Input id="settings-password-confirm" type="password" minLength={10} placeholder="Non enregistrée" /></Field>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="outline" onClick={() => notifySuccess("Simulation terminée", "Aucun mot de passe n’a été stocké.")}><KeyRound />Simuler le changement</Button>
                    <Button type="button" variant="destructive" onClick={logout}>Se déconnecter</Button>
                  </div>
                </CardContent>
              </Card>
            ) : null}

            {section === "private" ? (
              <Card>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div><CardTitle>Informations sensibles</CardTitle><CardDescription>Réservées à la vérification et jamais exposées automatiquement.</CardDescription></div>
                    <Badge variant={currentSession.user.accountStatus === "VERIFIED" ? "success" : "warning"}>{statusLabels[currentSession.user.accountStatus]}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {(institution?.legalDocuments ?? [
                    { id: "identity", name: "Document de vérification fictif.pdf", status: "Privé" },
                    { id: "certificate", name: "Attestation institutionnelle fictive.pdf", status: "Privé" },
                  ]).map((document) => (
                    <div key={document.id} className="flex items-center justify-between rounded-xl border p-4">
                      <div><p className="text-sm font-semibold">{document.name}</p><p className="mt-1 text-xs text-muted-foreground">Document privé · métadonnées uniquement</p></div>
                      <Badge variant="outline">{document.status}</Badge>
                    </div>
                  ))}
                  <p className="rounded-xl bg-warning/8 p-4 text-sm leading-6 text-warning">Le statut critique est en lecture seule. Seule l’administration HERITIA peut vérifier, suspendre ou demander une révision.</p>
                </CardContent>
              </Card>
            ) : null}
          </form>
        )}
      </div>

      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent>
          <form onSubmit={inviteAdmin}>
            <DialogHeader>
              <DialogTitle>Inviter un administrateur interne</DialogTitle>
              <DialogDescription>Seul un compte HERITIA Web existant peut être invité ; le rôle définit des permissions limitées à l’espace.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-5">
              <Field label="Compte existant" id="admin-user">
                <select id="admin-user" name="userId" required className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                  <option value="">Sélectionner un compte</option>
                  {availableUsers.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.profileType}</option>)}
                </select>
              </Field>
              <Field label="Rôle interne" id="admin-role">
                <select id="admin-role" name="role" required className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                  {Object.entries(rolePresets).map(([value, preset]) => <option key={value} value={value}>{preset.label}</option>)}
                </select>
              </Field>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setInviteOpen(false)}>Annuler</Button>
              <Button type="submit" disabled={!availableUsers.length}><UserPlus />Envoyer l’invitation</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label htmlFor={id}>{label}</Label>{children}</div>;
}

function SaveButton() {
  return <Button type="submit"><Save />Enregistrer</Button>;
}

function Preference({
  id,
  name,
  label,
  description,
  checked,
}: {
  id: string;
  name: string;
  label: string;
  description: string;
  checked: boolean;
}) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-3 rounded-xl border p-4">
      <Checkbox id={id} name={name} defaultChecked={checked} />
      <span><span className="block text-sm font-semibold">{label}</span><span className="mt-1 block text-xs leading-5 text-muted-foreground">{description}</span></span>
    </label>
  );
}
