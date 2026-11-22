import { Bell, Building2, FileCheck2, KeyRound, LockKeyhole, Palette, Save, ShieldCheck, UserPlus, UserRound, Users } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { adminAccessService } from "@/features/authentication/admin-access.service";
import { PasswordField } from "@/features/authentication/components/password-field";
import { evaluatePassword } from "@/features/authentication/password-policy";
import { useAuth } from "@/features/authentication/use-auth";
import { governanceService } from "@/services/governance/governance.service";
import { institutionService } from "@/services/institutions/institution.service";
import { settingsService, type WorkspaceSettings } from "@/services/settings/settings.service";
import { userService } from "@/services/users/user.service";
import { notifyError, notifySuccess } from "@/shared/components/feedback/notifications";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Checkbox } from "@/shared/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";

const statusLabels = { ACTIVE: "Actif", PENDING_VERIFICATION: "Vérification en attente", VERIFIED: "Vérifié", REVISION_REQUIRED: "Révision demandée", SUSPENDED: "Suspendu" } as const;
const rolePresets = {
  EDITOR: { label: "Éditeur de contenus", permissions: ["articles.read", "articles.create", "articles.update", "articles.submit"] },
  MEMBERS: { label: "Gestionnaire des membres", permissions: ["users.read", "players.read", "messages.read", "messages.create"] },
  OPERATIONS: { label: "Administrateur des opérations", permissions: ["users.read", "players.read", "articles.read", "articles.create", "articles.update", "articles.submit", "expeditions.read", "expeditions.update"] },
} as const;
type SectionId = "profile" | "institution" | "security" | "sensitive" | "notifications" | "admins" | "verification" | "preferences";

export function WorkspaceSettingsV2Page() {
  const { session, activeMembership, updateProfile, logout } = useAuth();
  const [section, setSection] = useState<SectionId>("profile");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [, setVersion] = useState(0);
  useEffect(() => { const refresh = () => setVersion((value) => value + 1); window.addEventListener("heritia:governance-updated", refresh); return () => window.removeEventListener("heritia:governance-updated", refresh); }, []);
  if (!session || !activeMembership) return null;
  const currentSession = session;
  const workspace = activeMembership.workspace;
  const institution = institutionService.list().find((item) => item.id === workspace.id);
  const initial = settingsService.get(session.user.id, workspace.id) ?? {
    publicEmail: institution?.publicEmail ?? "",
    phone: institution?.phone ?? "",
    website: institution?.website ?? "",
    bio: institution?.description ?? "",
    address: institution?.address ?? "",
    registrationNumber: institution?.registrationNumber ?? "",
    postalBox: institution?.postalBox ?? "",
    foundedYear: institution ? String(institution.foundedYear) : "",
    externalLinks: institution?.website ?? "",
    imageReferences: "",
    notificationEmail: false,
    notificationWorkflow: false,
    notificationSecurity: false,
    language: "fr",
    timezone: "Africa/Nairobi",
    density: "comfortable",
  } satisfies WorkspaceSettings;
  const isInstitution = ["SCHOOL", "UNIVERSITY", "MUSEUM", "NATIONAL_PARK"].includes(workspace.type);
  const supportsAdmins = isInstitution || workspace.type === "COMMUNITY";
  const internalAdmins = governanceService.listInternalAdmins(workspace.id);
  const availableUsers = userService.list().filter((item) => item.id !== currentSession.user.id && !internalAdmins.some((admin) => admin.userId === item.id));

  const sections: readonly { id: SectionId; label: string; icon: typeof UserRound; visible: boolean }[] = [
    { id: "profile", label: "Profil", icon: UserRound, visible: true }, { id: "institution", label: "Institution", icon: Building2, visible: isInstitution }, { id: "security", label: "Sécurité", icon: LockKeyhole, visible: true }, { id: "sensitive", label: "Informations sensibles", icon: ShieldCheck, visible: true }, { id: "notifications", label: "Notifications", icon: Bell, visible: true }, { id: "admins", label: "Administrateurs", icon: Users, visible: supportsAdmins }, { id: "verification", label: "Vérification", icon: FileCheck2, visible: true }, { id: "preferences", label: "Préférences", icon: Palette, visible: true },
  ];

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = new FormData(event.currentTarget); const previous = settingsService.get(currentSession.user.id, workspace.id) ?? initial;
    const selectedLanguage = section === "preferences"
      ? form.get("language") === "en" ? "en" : "fr"
      : previous.language;
    const data: WorkspaceSettings = { publicEmail: String(form.get("publicEmail") ?? previous.publicEmail), phone: String(form.get("phone") ?? previous.phone), website: String(form.get("website") ?? previous.website), bio: String(form.get("bio") ?? previous.bio), address: String(form.get("address") ?? previous.address), registrationNumber: String(form.get("registrationNumber") ?? previous.registrationNumber), postalBox: String(form.get("postalBox") ?? previous.postalBox), foundedYear: String(form.get("foundedYear") ?? previous.foundedYear), externalLinks: String(form.get("externalLinks") ?? previous.externalLinks), imageReferences: String(form.get("imageReferences") ?? previous.imageReferences), notificationEmail: section === "notifications" ? form.get("notificationEmail") === "on" : previous.notificationEmail, notificationWorkflow: section === "notifications" ? form.get("notificationWorkflow") === "on" : previous.notificationWorkflow, notificationSecurity: section === "notifications" ? form.get("notificationSecurity") === "on" : previous.notificationSecurity, language: selectedLanguage, timezone: String(form.get("timezone") ?? previous.timezone), density: String(form.get("density") ?? previous.density) };
    try { await settingsService.save(currentSession.user.id, workspace.id, data); updateProfile(String(form.get("name") ?? currentSession.user.name).trim(), String(form.get("title") ?? currentSession.user.title).trim()); notifySuccess("Paramètres enregistrés", "Les données publiques restent séparées des justificatifs privés de vérification."); } catch (error) { notifyError("Les paramètres n’ont pas été enregistrés", error instanceof Error ? error.message : undefined); }
  }
  async function inviteAdmin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = new FormData(event.currentTarget); const user = availableUsers.find((item) => item.id === String(form.get("userId"))); const preset = rolePresets[String(form.get("role")) as keyof typeof rolePresets]; if (!user || !preset) return;
    try { await governanceService.inviteInternalAdmin({ userId: user.id, name: user.name, email: user.emailPublic ?? "Adresse privée", title: user.role, role: preset.label, workspaceId: workspace.id, workspaceName: workspace.name, scope: `${workspace.type.toLocaleLowerCase()}:${workspace.id}`, permissions: preset.permissions, actorId: currentSession.user.id, actorName: currentSession.user.name }); setInviteOpen(false); notifySuccess("Invitation enregistrée", "Le compte existant a été notifié et l’action ajoutée à l’historique."); } catch (error) { notifyError("L'invitation n'a pas été enregistrée", error instanceof Error ? error.message : undefined); }
  }

  return <div className="space-y-6">
    <PageHeader eyebrow="Compte et espace de travail" title="Paramètres" description="Gérez l’identité publique, les informations institutionnelles, les accès, la vérification et les préférences de travail." />
    <div className="grid min-w-0 gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
      <aside className="min-w-0 lg:sticky lg:top-20 lg:self-start"><nav aria-label="Catégories de paramètres" className="flex gap-2 overflow-x-auto rounded-xl border bg-card p-2 lg:flex-col">{sections.filter((item) => item.visible).map(({ id, label, icon: Icon }) => <button key={id} type="button" onClick={() => setSection(id)} className={`inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 text-left text-sm font-medium transition-colors ${section === id ? "bg-petrol-soft text-petrol" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}><Icon className="size-4" />{label}</button>)}</nav><div className="mt-3 hidden rounded-xl border border-info/15 bg-petrol-soft p-4 text-sm lg:block"><p className="font-semibold">{workspace.name}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Les changements s’appliquent uniquement à cet espace, sauf mention explicite d’un réglage global.</p></div></aside>
      <main className="min-w-0">
        {section === "admins" ? <SettingsSection title="Administrateurs de l’espace" description="Invitez des comptes HERITIA existants et maintenez chaque permission dans le périmètre de cet espace." action={activeMembership.permissions.includes("internal-admins.manage") ? <Button onClick={() => setInviteOpen(true)}><UserPlus /> Inviter un administrateur</Button> : undefined}><div className="space-y-3">{internalAdmins.length ? internalAdmins.map((admin) => <article key={admin.id} className="rounded-xl border p-4"><div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><p className="font-semibold">{admin.name}</p><p className="mt-1 text-sm text-muted-foreground">{admin.title} · {admin.email}</p></div><Badge variant={admin.status === "ACTIVE" ? "success" : "warning"}>{admin.status === "ACTIVE" ? "Actif" : "Invité"}</Badge></div><div className="mt-4 flex flex-wrap gap-2"><Badge variant="neutral">{admin.role}</Badge><Badge variant="outline">{admin.scope}</Badge><Badge variant="outline">{admin.permissions.length} permissions</Badge></div></article>) : <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">Aucun administrateur interne n’est rattaché à cet espace.</p>}</div></SettingsSection> : null}
        {section !== "admins" ? <form onSubmit={save}>
          {section === "profile" ? <SettingsSection title="Profil personnel" description="Identité globale du compte et informations publiques montrées aux collaborateurs."><div className="flex flex-col gap-5 sm:flex-row sm:items-center"><div className="grid size-20 shrink-0 place-items-center rounded-full border bg-petrol-soft text-2xl font-semibold text-petrol">{session.user.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</div><div><p className="font-semibold">Image de profil</p><p className="mt-1 text-sm text-muted-foreground">Utilisez une image carrée d’au moins 400 × 400 px.</p><Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => notifyError("Téléversement indisponible", "Le service de stockage de fichiers n’est pas encore accessible.")}>Changer l’image</Button></div></div><div className="grid gap-4 sm:grid-cols-2"><Field id="settings-name" label="Nom public"><Input id="settings-name" name="name" defaultValue={session.user.name} required /></Field><Field id="settings-title" label="Titre ou domaine"><Input id="settings-title" name="title" defaultValue={session.user.title} required /></Field><Field id="settings-email" label="E-mail public"><Input id="settings-email" name="publicEmail" type="email" defaultValue={initial.publicEmail} /></Field><Field id="settings-website" label="Site professionnel"><Input id="settings-website" name="website" type="url" defaultValue={initial.website} /></Field></div><Field id="settings-bio" label="Biographie"><Textarea id="settings-bio" name="bio" defaultValue={initial.bio} className="min-h-32" /></Field><SaveButton /></SettingsSection> : null}
          {section === "institution" ? <SettingsSection title="Profil de l’institution" description="Données publiques alignées sur le dossier d’inscription HERITIA Web."><div className="flex flex-col gap-3 rounded-xl border bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs text-muted-foreground">Institution active</p><p className="mt-1 font-semibold">{workspace.name}</p></div>{initial.foundedYear ? <Badge variant="outline">Fondée en {initial.foundedYear} · {Math.max(0, new Date().getFullYear() - Number(initial.foundedYear))} ans</Badge> : null}</div><div className="grid gap-4 sm:grid-cols-2"><Field id="settings-address" label="Adresse publique"><Input id="settings-address" name="address" defaultValue={initial.address} /></Field><Field id="settings-registration" label="Numéro d’enregistrement"><Input id="settings-registration" name="registrationNumber" defaultValue={initial.registrationNumber} /></Field><Field id="settings-postal-box" label="Boîte postale"><Input id="settings-postal-box" name="postalBox" defaultValue={initial.postalBox} /></Field><Field id="settings-phone" label="Téléphone public"><Input id="settings-phone" name="phone" defaultValue={initial.phone} /></Field><Field id="settings-year" label="Année de fondation"><Input id="settings-year" name="foundedYear" type="number" min="1800" max={new Date().getFullYear()} defaultValue={initial.foundedYear} /></Field><Field id="settings-links" label="Liens externes"><Input id="settings-links" name="externalLinks" defaultValue={initial.externalLinks} placeholder="Site web ou profil social" /></Field></div><Field id="settings-images" label="Références d’images"><Textarea id="settings-images" name="imageReferences" defaultValue={initial.imageReferences} placeholder="Une référence approuvée par ligne" /><p className="text-xs text-muted-foreground">Le téléversement reste local jusqu’à la connexion des services de stockage.</p></Field><Field id="settings-institution-description" label="Description publique"><Textarea id="settings-institution-description" name="bio" defaultValue={initial.bio} className="min-h-36" /></Field><SaveButton /></SettingsSection> : null}
          {section === "security" ? <SecuritySettings onLogout={logout} /> : null}
          {section === "sensitive" ? <SettingsSection title="Informations sensibles" description="Les pièces privées d’identité et les dossiers légaux restent séparés des champs publics."><div className="flex items-center gap-3 rounded-xl border border-warning/30 bg-warning/5 p-4"><ShieldCheck className="size-5 shrink-0 text-warning" /><p className="text-sm leading-6">L’accès est restreint. Ces données ne sont jamais affichées publiquement.</p></div>{institution?.legalDocuments.length ? institution.legalDocuments.map((document) => <div key={document.id} className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-semibold">{document.name}</p><p className="mt-1 text-xs text-muted-foreground">Document privé · métadonnées uniquement</p></div><Badge variant="outline">{document.status === "PRIVATE" ? "Privé" : document.status === "VERIFIED" ? "Vérifié" : document.status === "REVISION_REQUIRED" ? "Révision demandée" : "En attente"}</Badge></div>) : <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">Aucun document sensible n’a été enregistré.</p>}</SettingsSection> : null}
          {section === "notifications" ? <SettingsSection title="Préférences de notification" description="Choisissez les événements du compte et du circuit de validation qui nécessitent votre attention."><Preference id="notification-email" name="notificationEmail" label="Résumé par e-mail" description="Recevoir un résumé concis lorsque l’envoi d’e-mails sera connecté." checked={initial.notificationEmail} /><Preference id="notification-workflow" name="notificationWorkflow" label="Circuit des contributions" description="Mises à jour de soumission, révision, approbation, publication et rejet." checked={initial.notificationWorkflow} /><Preference id="notification-security" name="notificationSecurity" label="Sécurité du compte" description="Changements de session et actions sensibles sur le compte." checked={initial.notificationSecurity} /><SaveButton /></SettingsSection> : null}
          {section === "verification" ? <SettingsSection title="Vérification" description="Statut actuel et responsabilité de l’examen HERITIA."><div className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm text-muted-foreground">Statut actuel du compte</p><p className="mt-1 font-semibold">{statusLabels[session.user.accountStatus]}</p></div><Badge variant={session.user.accountStatus === "VERIFIED" ? "success" : "warning"}>{statusLabels[session.user.accountStatus]}</Badge></div><p className="rounded-xl bg-muted/40 p-4 text-sm leading-6 text-muted-foreground">Le statut de vérification est en lecture seule. Les pièces et décisions enregistrées par HERITIA apparaîtront ici.</p></SettingsSection> : null}
{section === "preferences" ? <SettingsSection title="Préférences de l’espace" description="Réglez la langue, le fuseau horaire et la densité d’information pour ce navigateur."><div className="grid gap-4 sm:grid-cols-2"><Field id="settings-language" label="Langue de l’interface"><Select id="settings-language" name="language" defaultValue={initial.language}><option value="fr">Français</option><option value="en">Anglais</option></Select></Field><Field id="settings-timezone" label="Fuseau horaire"><Select id="settings-timezone" name="timezone" defaultValue={initial.timezone}><option value="Africa/Kinshasa">Afrique/Kinshasa</option><option value="Africa/Nairobi">Afrique/Nairobi</option><option value="UTC">UTC</option></Select></Field><Field id="settings-density" label="Densité d’information"><Select id="settings-density" name="density" defaultValue={initial.density}><option value="comfortable">Confortable</option><option value="compact">Compacte</option></Select></Field></div><SaveButton /></SettingsSection> : null}
        </form> : null}
      </main>
    </div>
    <Dialog open={inviteOpen} onOpenChange={setInviteOpen}><DialogContent><form onSubmit={inviteAdmin}><DialogHeader><DialogTitle>Inviter un administrateur</DialogTitle><DialogDescription>Choisissez un compte HERITIA existant et un rôle limité à cet espace de travail.</DialogDescription></DialogHeader><div className="space-y-4 py-5"><Field id="admin-user" label="Compte existant"><Select id="admin-user" name="userId" required defaultValue=""><option value="">Sélectionner un compte</option>{availableUsers.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.profileType}</option>)}</Select></Field><Field id="admin-role" label="Rôle dans l’espace"><Select id="admin-role" name="role" required defaultValue="EDITOR">{Object.entries(rolePresets).map(([value, preset]) => <option key={value} value={value}>{preset.label}</option>)}</Select></Field></div><DialogFooter><Button type="button" variant="outline" onClick={() => setInviteOpen(false)}>Annuler</Button><Button type="submit" disabled={!availableUsers.length}><UserPlus /> Envoyer l’invitation</Button></DialogFooter></form></DialogContent></Dialog>
  </div>;
}

function SettingsSection({ title, description, action, children }: { title: string; description: string; action?: React.ReactNode; children: React.ReactNode }) { return <section className="rounded-2xl border bg-card"><header className="flex flex-col gap-3 border-b px-5 py-4 sm:flex-row sm:items-start sm:justify-between"><div><h2 className="text-lg font-semibold">{title}</h2><p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p></div>{action}</header><div className="space-y-5 p-5">{children}</div></section>; }
function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) { return <div className="space-y-2"><Label htmlFor={id}>{label}</Label>{children}</div>; }
function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) { return <select {...props} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20" />; }
function SaveButton() { return <Button type="submit"><Save /> Enregistrer les modifications</Button>; }
function Preference({ id, name, label, description, checked }: { id: string; name: string; label: string; description: string; checked: boolean }) { return <label htmlFor={id} className="flex cursor-pointer items-start gap-3 rounded-xl border p-4"><Checkbox id={id} name={name} defaultChecked={checked} /><span><span className="block text-sm font-semibold">{label}</span><span className="mt-1 block text-xs leading-5 text-muted-foreground">{description}</span></span></label>; }

function SecuritySettings({ onLogout }: { onLogout: () => void }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [loading, setLoading] = useState(false);

  async function changePassword() {
    const result = evaluatePassword(newPassword);
    if (!currentPassword || !result.isValid || newPassword !== confirmation) {
      notifyError(
        "Mot de passe invalide",
        result.errors[0]
          ?? "Vérifiez le mot de passe actuel et sa confirmation.",
      );
      return;
    }

    setLoading(true);
    try {
      await adminAccessService.changePassword({
        currentPassword,
        newPassword,
        confirmPassword: confirmation,
      });
      notifySuccess(
        "Mot de passe modifié",
        "Les autres sessions ont été révoquées. Reconnectez-vous avec le nouveau mot de passe.",
      );
      onLogout();
    } catch (error) {
      notifyError(
        "Le mot de passe n'a pas été modifié",
        error instanceof Error ? error.message : undefined,
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <SettingsSection
      title="Sécurité du compte"
      description="Modifiez réellement le mot de passe. Le serveur vérifie l'ancien secret, applique la politique de sécurité et révoque les autres sessions."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <PasswordField
          id="settings-current-password"
          label="Mot de passe actuel"
          value={currentPassword}
          autoComplete="current-password"
          showStrength={false}
          showRules={false}
          onChange={setCurrentPassword}
        />
        <div className="hidden sm:block" />
        <PasswordField
          id="settings-new-password"
          label="Nouveau mot de passe"
          value={newPassword}
          onChange={setNewPassword}
        />
        <PasswordField
          id="settings-password-confirm"
          label="Confirmer le mot de passe"
          value={confirmation}
          showStrength={false}
          showRules={false}
          onChange={setConfirmation}
          error={confirmation && newPassword !== confirmation
            ? "Les deux mots de passe ne correspondent pas."
            : undefined}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={() => void changePassword()} loading={loading} loadingLabel="Modification en cours">
          <KeyRound /> Modifier le mot de passe
        </Button>
        <Button type="button" variant="destructive" onClick={onLogout}>Se déconnecter</Button>
      </div>
    </SettingsSection>
  );
}
