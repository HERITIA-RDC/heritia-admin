import { Bell, Building2, FileCheck2, ImagePlus, KeyRound, LockKeyhole, Palette, Save, ShieldCheck, Trash2, UserPlus, UserRound, Users, Volume2 } from "lucide-react";
import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from "react";
import { adminAccessService } from "@/features/authentication/admin-access.service";
import { PasswordField } from "@/features/authentication/components/password-field";
import { evaluatePassword } from "@/features/authentication/password-policy";
import { useAuth } from "@/features/authentication/use-auth";
import { governanceService } from "@/services/governance/governance.service";
import { institutionService } from "@/services/institutions/institution.service";
import { notificationSoundService } from "@/services/notifications/notification-sound.service";
import { uploadProfileImage, validateProfileImage } from "@/services/profiles/profile-image.service";
import { DEFAULT_WORKSPACE_SETTINGS, settingsService, type WorkspaceSettings } from "@/services/settings/settings.service";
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

const statusLabels = { ACTIVE: "Actif", PENDING_VERIFICATION: "Vérification en attente", VERIFIED: "Vérifié", REVISION_REQUIRED: "Révision demandée", REJECTED: "Rejeté", SUSPENDED: "Suspendu" } as const;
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
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const [profileImageOverride, setProfileImageOverride] = useState<string | null>(null);
  const profileImageInput = useRef<HTMLInputElement>(null);
  const [, setGovernanceVersion] = useState(0);
  const [settingsVersion, setSettingsVersion] = useState(0);
  useEffect(() => {
    const refreshGovernance = () => {
      setGovernanceVersion((value) => value + 1);
    };
    const refreshSettings = () => {
      setSettingsVersion((value) => value + 1);
    };
    window.addEventListener("heritia:governance-updated", refreshGovernance);
    window.addEventListener("heritia:settings-updated", refreshSettings);
    return () => {
      window.removeEventListener("heritia:governance-updated", refreshGovernance);
      window.removeEventListener("heritia:settings-updated", refreshSettings);
    };
  }, []);
  if (!session || !activeMembership) return null;
  const currentSession = session;
  const workspace = activeMembership.workspace;
  const institution = institutionService.list().find((item) => item.id === workspace.id);
  const initial = settingsService.get(session.user.id, workspace.id) ?? {
    ...DEFAULT_WORKSPACE_SETTINGS,
    profileImageUrl: session.user.avatarUrl ?? "",
    publicEmail: institution?.publicEmail ?? "",
    phone: institution?.phone ?? "",
    website: institution?.website ?? "",
    bio: institution?.description ?? "",
    address: institution?.address ?? "",
    registrationNumber: institution?.registrationNumber ?? "",
    postalBox: institution?.postalBox ?? "",
    foundedYear: institution ? String(institution.foundedYear) : "",
    externalLinks: institution?.website ?? "",
  } satisfies WorkspaceSettings;
  const profileImageUrl = profileImageOverride ?? initial.profileImageUrl;
  const isInstitution = ["SCHOOL", "UNIVERSITY", "MUSEUM", "NATIONAL_PARK"].includes(workspace.type);
  const supportsAdmins = isInstitution || workspace.type === "COMMUNITY";
  const internalAdmins = governanceService.listInternalAdmins(workspace.id);
  const availableUsers = userService.list().filter((item) => item.id !== currentSession.user.id && !internalAdmins.some((admin) => admin.userId === item.id));

  const sections: readonly { id: SectionId; label: string; icon: typeof UserRound; visible: boolean }[] = [
    { id: "profile", label: "Profil", icon: UserRound, visible: true }, { id: "institution", label: "Institution", icon: Building2, visible: isInstitution }, { id: "security", label: "Sécurité", icon: LockKeyhole, visible: true }, { id: "sensitive", label: "Informations sensibles", icon: ShieldCheck, visible: true }, { id: "notifications", label: "Notifications", icon: Bell, visible: true }, { id: "admins", label: "Administrateurs", icon: Users, visible: supportsAdmins }, { id: "verification", label: "Vérification", icon: FileCheck2, visible: true }, { id: "preferences", label: "Préférences", icon: Palette, visible: true },
  ];

  function selectProfileImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      validateProfileImage(file);
      const reader = new FileReader();
      reader.addEventListener("load", () => {
        setProfileImageOverride(String(reader.result ?? ""));
      });
      reader.readAsDataURL(file);
      setProfileImageFile(file);
    } catch (error) {
      event.target.value = "";
      notifyError(
        "L'image n'a pas été sélectionnée",
        error instanceof Error ? error.message : undefined,
      );
    }
  }

  function removeProfileImage() {
    setProfileImageFile(null);
    setProfileImageOverride("");
    if (profileImageInput.current) profileImageInput.current.value = "";
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const previous = settingsService.get(currentSession.user.id, workspace.id) ?? initial;
    const selectedLanguage = section === "preferences"
      ? form.get("language") === "en" ? "en" : "fr"
      : previous.language;
    try {
      const uploadedProfileImageUrl = section === "profile" && profileImageFile
        ? await uploadProfileImage(profileImageFile)
        : profileImageOverride ?? previous.profileImageUrl;
      const data: WorkspaceSettings = {
        profileImageUrl: uploadedProfileImageUrl,
        publicEmail: String(form.get("publicEmail") ?? previous.publicEmail),
        phone: String(form.get("phone") ?? previous.phone),
        website: String(form.get("website") ?? previous.website),
        bio: String(form.get("bio") ?? previous.bio),
        address: String(form.get("address") ?? previous.address),
        registrationNumber: String(form.get("registrationNumber") ?? previous.registrationNumber),
        postalBox: String(form.get("postalBox") ?? previous.postalBox),
        foundedYear: String(form.get("foundedYear") ?? previous.foundedYear),
        externalLinks: String(form.get("externalLinks") ?? previous.externalLinks),
        imageReferences: String(form.get("imageReferences") ?? previous.imageReferences),
        notificationEmail: section === "notifications"
          ? form.get("notificationEmail") === "on"
          : previous.notificationEmail,
        notificationEmailFrequency: section === "notifications"
          ? String(form.get("notificationEmailFrequency") ?? "DAILY") as WorkspaceSettings["notificationEmailFrequency"]
          : previous.notificationEmailFrequency,
        notificationWorkflow: section === "notifications"
          ? form.get("notificationWorkflow") === "on"
          : previous.notificationWorkflow,
        notificationSecurity: section === "notifications"
          ? form.get("notificationSecurity") === "on"
          : previous.notificationSecurity,
        notificationSound: section === "notifications"
          ? form.get("notificationSound") === "on"
          : previous.notificationSound,
        actionSound: section === "notifications"
          ? form.get("actionSound") === "on"
          : previous.actionSound,
        language: selectedLanguage,
        timezone: String(form.get("timezone") ?? previous.timezone),
        density: String(form.get("density") ?? previous.density),
      };
      const saved = await settingsService.save(
        currentSession.user.id,
        workspace.id,
        data,
      );
      setProfileImageFile(null);
      setProfileImageOverride(saved.profileImageUrl);
      updateProfile(
        String(form.get("name") ?? currentSession.user.name).trim(),
        String(form.get("title") ?? currentSession.user.title).trim(),
        saved.profileImageUrl || undefined,
      );
      notifySuccess(
        "Paramètres enregistrés",
        "Les préférences sont synchronisées avec les services HERITIA.",
      );
    } catch (error) {
      notifyError(
        "Les paramètres n'ont pas été enregistrés",
        error instanceof Error ? error.message : undefined,
      );
    }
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
        {section !== "admins" ? <form key={`${workspace.id}:${settingsVersion}`} onSubmit={save}>
          {section === "profile" ? (
            <SettingsSection
              title="Profil personnel"
              description="Identité globale du compte et informations publiques montrées aux collaborateurs."
            >
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                {profileImageUrl ? (
                  <img
                    src={profileImageUrl}
                    alt={`Photo de profil de ${session.user.name}`}
                    className="size-20 shrink-0 rounded-full border object-cover"
                  />
                ) : (
                  <div className="grid size-20 shrink-0 place-items-center rounded-full border bg-petrol-soft text-2xl font-semibold text-petrol">
                    {session.user.name
                      .split(" ")
                      .map((part) => part[0])
                      .slice(0, 2)
                      .join("")}
                  </div>
                )}
                <div>
                  <p className="font-semibold">Image de profil</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    JPG, PNG ou WebP, 5 Mo maximum. L'image est stockée par l'API HERITIA.
                  </p>
                  <Input
                    ref={profileImageInput}
                    id="settings-profile-image"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={selectProfileImage}
                  />
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => profileImageInput.current?.click()}
                    >
                      <ImagePlus />
                      {profileImageUrl ? "Changer l'image" : "Ajouter une image"}
                    </Button>
                    {profileImageUrl ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={removeProfileImage}
                      >
                        <Trash2 />
                        Supprimer
                      </Button>
                    ) : null}
                  </div>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="settings-name" label="Nom public">
                  <Input
                    id="settings-name"
                    name="name"
                    defaultValue={session.user.name}
                    required
                  />
                </Field>
                <Field id="settings-title" label="Titre ou domaine">
                  <Input
                    id="settings-title"
                    name="title"
                    defaultValue={session.user.title}
                    required
                  />
                </Field>
                <Field id="settings-email" label="E-mail public">
                  <Input
                    id="settings-email"
                    name="publicEmail"
                    type="email"
                    defaultValue={initial.publicEmail}
                  />
                </Field>
                <Field id="settings-website" label="Site professionnel">
                  <Input
                    id="settings-website"
                    name="website"
                    type="url"
                    defaultValue={initial.website}
                  />
                </Field>
              </div>
              <Field id="settings-bio" label="Biographie">
                <Textarea
                  id="settings-bio"
                  name="bio"
                  defaultValue={initial.bio}
                  className="min-h-32"
                />
              </Field>
              <SaveButton />
            </SettingsSection>
          ) : null}
          {section === "institution" ? <SettingsSection title="Profil de l’institution" description="Données publiques alignées sur le dossier d’inscription HERITIA Web."><div className="flex flex-col gap-3 rounded-xl border bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs text-muted-foreground">Institution active</p><p className="mt-1 font-semibold">{workspace.name}</p></div>{initial.foundedYear ? <Badge variant="outline">Fondée en {initial.foundedYear} · {Math.max(0, new Date().getFullYear() - Number(initial.foundedYear))} ans</Badge> : null}</div><div className="grid gap-4 sm:grid-cols-2"><Field id="settings-address" label="Adresse publique"><Input id="settings-address" name="address" defaultValue={initial.address} /></Field><Field id="settings-registration" label="Numéro d’enregistrement"><Input id="settings-registration" name="registrationNumber" defaultValue={initial.registrationNumber} /></Field><Field id="settings-postal-box" label="Boîte postale"><Input id="settings-postal-box" name="postalBox" defaultValue={initial.postalBox} /></Field><Field id="settings-phone" label="Téléphone public"><Input id="settings-phone" name="phone" defaultValue={initial.phone} /></Field><Field id="settings-year" label="Année de fondation"><Input id="settings-year" name="foundedYear" type="number" min="1800" max={new Date().getFullYear()} defaultValue={initial.foundedYear} /></Field><Field id="settings-links" label="Liens externes"><Input id="settings-links" name="externalLinks" defaultValue={initial.externalLinks} placeholder="Site web ou profil social" /></Field></div><Field id="settings-images" label="Références d’images"><Textarea id="settings-images" name="imageReferences" defaultValue={initial.imageReferences} placeholder="Une référence approuvée par ligne" /><p className="text-xs text-muted-foreground">Le téléversement reste local jusqu’à la connexion des services de stockage.</p></Field><Field id="settings-institution-description" label="Description publique"><Textarea id="settings-institution-description" name="bio" defaultValue={initial.bio} className="min-h-36" /></Field><SaveButton /></SettingsSection> : null}
          {section === "security" ? <SecuritySettings onLogout={logout} /> : null}
          {section === "sensitive" ? <SettingsSection title="Informations sensibles" description="Les pièces privées d’identité et les dossiers légaux restent séparés des champs publics."><div className="flex items-center gap-3 rounded-xl border border-warning/30 bg-warning/5 p-4"><ShieldCheck className="size-5 shrink-0 text-warning" /><p className="text-sm leading-6">L’accès est restreint. Ces données ne sont jamais affichées publiquement.</p></div>{institution?.legalDocuments.length ? institution.legalDocuments.map((document) => <div key={document.id} className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-semibold">{document.name}</p><p className="mt-1 text-xs text-muted-foreground">Document privé · métadonnées uniquement</p></div><Badge variant="outline">{document.status === "PRIVATE" ? "Privé" : document.status === "VERIFIED" ? "Vérifié" : document.status === "REVISION_REQUIRED" ? "Révision demandée" : "En attente"}</Badge></div>) : <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">Aucun document sensible n’a été enregistré.</p>}</SettingsSection> : null}
          {section === "notifications" ? (
            <SettingsSection
              title="Préférences de notification"
              description="Configurez les canaux e-mail et sonores utilisés par les services HERITIA."
            >
              <Preference
                id="notification-email"
                name="notificationEmail"
                label="Notifications par e-mail"
                description="Active l'envoi par e-mail pour les catégories autorisées ci-dessous."
                checked={initial.notificationEmail}
              />
              <Field
                id="notification-email-frequency"
                label="Fréquence des e-mails"
              >
                <Select
                  id="notification-email-frequency"
                  name="notificationEmailFrequency"
                  defaultValue={initial.notificationEmailFrequency}
                >
                  <option value="IMMEDIATE">Immédiatement</option>
                  <option value="DAILY">Résumé quotidien</option>
                  <option value="WEEKLY">Résumé hebdomadaire</option>
                </Select>
              </Field>
              <Preference
                id="notification-workflow"
                name="notificationWorkflow"
                label="Circuit des contributions"
                description="Soumission, révision, approbation, publication et rejet."
                checked={initial.notificationWorkflow}
              />
              <Preference
                id="notification-security"
                name="notificationSecurity"
                label="Sécurité du compte"
                description="Changements de session et actions sensibles sur le compte."
                checked={initial.notificationSecurity}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <Preference
                  id="notification-sound"
                  name="notificationSound"
                  label="Son des nouvelles notifications"
                  description="Joue un signal lors de la réception d'un message ou d'une notification."
                  checked={initial.notificationSound}
                />
                <Preference
                  id="action-sound"
                  name="actionSound"
                  label="Son des actions réussies"
                  description="Confirme les enregistrements et actions terminées avec succès."
                  checked={initial.actionSound}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => notificationSoundService.preview("notification")}
                >
                  <Volume2 />
                  Tester le son de notification
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => notificationSoundService.preview("action")}
                >
                  <Volume2 />
                  Tester le son d'action
                </Button>
              </div>
              <SaveButton />
            </SettingsSection>
          ) : null}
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
