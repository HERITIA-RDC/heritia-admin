import { Bell, Building2, LockKeyhole, Save, ShieldCheck, UserRound } from "lucide-react";
import { type FormEvent, useState } from "react";
import { useAuth } from "@/features/authentication/use-auth";
import { storageService } from "@/services/storage/storage.service";
import { notifySuccess } from "@/shared/components/feedback/notifications";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Checkbox } from "@/shared/components/ui/checkbox";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";

interface SettingsData {
  publicEmail: string;
  phone: string;
  website: string;
  bio: string;
  address: string;
  foundationYear: string;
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

export function SettingsPage() {
  const { session, activeMembership, updateProfile, logout } = useAuth();
  const [section, setSection] = useState("profile");
  if (!session || !activeMembership) return null;
  const currentSession = session;
  const storageKey = `settings:${session.user.id}:${activeMembership.workspace.id}`;
  const initial = storageService.read<SettingsData>(storageKey) ?? {
    publicEmail: `${activeMembership.workspace.id}@example.invalid`,
    phone: "+243 000 000 000",
    website: "https://example.invalid",
    bio: "Profil de démonstration utilisé pour tester les informations publiques autorisées.",
    address: "Adresse fictive, République démocratique du Congo",
    foundationYear: "2001",
    notificationEmail: true,
    notificationWorkflow: true,
    notificationSecurity: true,
  };
  const isInstitution = ["SCHOOL", "UNIVERSITY", "MUSEUM", "NATIONAL_PARK"].includes(activeMembership.workspace.type);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const data: SettingsData = {
      publicEmail: String(form.get("publicEmail") ?? initial.publicEmail),
      phone: String(form.get("phone") ?? initial.phone),
      website: String(form.get("website") ?? initial.website),
      bio: String(form.get("bio") ?? initial.bio),
      address: String(form.get("address") ?? initial.address),
      foundationYear: String(form.get("foundationYear") ?? initial.foundationYear),
      notificationEmail: form.get("notificationEmail") === "on",
      notificationWorkflow: form.get("notificationWorkflow") === "on",
      notificationSecurity: form.get("notificationSecurity") === "on",
    };
    storageService.write(storageKey, data);
    const name = String(form.get("name") ?? currentSession.user.name).trim();
    const title = String(form.get("title") ?? currentSession.user.title).trim();
    updateProfile(name, title);
    notifySuccess("Paramètres enregistrés", "Le bloc utilisateur de la navigation a été actualisé.");
  }

  const sections = [
    ["profile", "Profil", UserRound],
    ...(isInstitution ? [["institution", "Institution", Building2] as const] : []),
    ["notifications", "Notifications", Bell],
    ["security", "Sécurité", LockKeyhole],
    ["private", "Informations sensibles", ShieldCheck],
  ] as const;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Compte et espace" title="Paramètres" description="Les données publiques, préférences et documents privés sont gérés dans des sections distinctes." />
      <div className="grid gap-5 lg:grid-cols-[240px_1fr]">
        <Card className="h-fit"><CardContent className="space-y-1 p-3">{sections.map(([id, label, Icon]) => <Button key={id} variant={section === id ? "secondary" : "ghost"} className="w-full justify-start" onClick={() => setSection(id)}><Icon />{label}</Button>)}</CardContent></Card>
        <form onSubmit={save}>
          {section === "profile" ? <Card><CardHeader><CardTitle>Profil utilisateur</CardTitle><CardDescription>Informations visibles dans HERITIA Admin et, si autorisé, dans un futur profil public.</CardDescription></CardHeader><CardContent className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2"><Field label="Nom public" id="settings-name"><Input id="settings-name" name="name" defaultValue={session.user.name} required /></Field><Field label="Titre ou domaine" id="settings-title"><Input id="settings-title" name="title" defaultValue={session.user.title} required /></Field></div>
            <Field label="Biographie" id="settings-bio"><Textarea id="settings-bio" name="bio" defaultValue={initial.bio} className="min-h-28" /></Field>
            <div className="grid gap-4 sm:grid-cols-2"><Field label="E-mail public" id="settings-email"><Input id="settings-email" name="publicEmail" type="email" defaultValue={initial.publicEmail} /></Field><Field label="Site professionnel" id="settings-website"><Input id="settings-website" name="website" type="url" defaultValue={initial.website} /></Field></div>
            <SaveButton />
          </CardContent></Card> : null}
          {section === "institution" ? <Card><CardHeader><CardTitle>Profil institutionnel</CardTitle><CardDescription>Ces champs publics restent séparés des justificatifs privés.</CardDescription></CardHeader><CardContent className="space-y-5">
            <div className="rounded-xl border bg-muted/40 p-4"><p className="text-xs text-muted-foreground">Institution active</p><p className="mt-1 font-semibold">{activeMembership.workspace.name}</p></div>
            <Field label="Adresse publique" id="settings-address"><Input id="settings-address" name="address" defaultValue={initial.address} /></Field>
            <div className="grid gap-4 sm:grid-cols-2"><Field label="Téléphone public" id="settings-phone"><Input id="settings-phone" name="phone" defaultValue={initial.phone} /></Field><Field label="Année de fondation" id="settings-year"><Input id="settings-year" name="foundationYear" inputMode="numeric" defaultValue={initial.foundationYear} /></Field></div>
            <SaveButton />
          </CardContent></Card> : null}
          {section === "notifications" ? <Card><CardHeader><CardTitle>Préférences de notifications</CardTitle><CardDescription>Choisissez les événements utiles sans modifier l’historique existant.</CardDescription></CardHeader><CardContent className="space-y-4">
            <Preference id="notification-email" name="notificationEmail" label="Résumé par e-mail" description="Recevoir un futur résumé lorsque l’API de messagerie sera disponible." checked={initial.notificationEmail} />
            <Preference id="notification-workflow" name="notificationWorkflow" label="Circuit des contributions" description="Révision, approbation, publication et rejet." checked={initial.notificationWorkflow} />
            <Preference id="notification-security" name="notificationSecurity" label="Sécurité du compte" description="Sessions et actions sensibles." checked={initial.notificationSecurity} />
            <SaveButton />
          </CardContent></Card> : null}
          {section === "security" ? <Card><CardHeader><CardTitle>Sécurité</CardTitle><CardDescription>Préparation de l’interface future ; aucune sécurité serveur n’est simulée.</CardDescription></CardHeader><CardContent className="space-y-5">
            <div className="rounded-xl border p-4"><p className="font-semibold">Session locale de démonstration</p><p className="mt-1 text-sm text-muted-foreground">La session ne contient aucun mot de passe. L’API gérera ultérieurement les jetons, leur rotation et leur révocation.</p></div>
            <div className="grid gap-4 sm:grid-cols-2"><Field label="Nouveau mot de passe fictif" id="settings-password"><Input id="settings-password" type="password" minLength={10} placeholder="Non enregistré" /></Field><Field label="Confirmation" id="settings-password-confirm"><Input id="settings-password-confirm" type="password" minLength={10} placeholder="Non enregistrée" /></Field></div>
            <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" onClick={() => notifySuccess("Simulation terminée", "Aucun mot de passe n’a été stocké.")}>Simuler le changement</Button><Button type="button" variant="destructive" onClick={logout}>Se déconnecter</Button></div>
          </CardContent></Card> : null}
          {/* Le statut critique est affiché en lecture seule et reste contrôlé par HERITIA. */}
          {section === "private" ? <Card><CardHeader><div className="flex flex-wrap items-center justify-between gap-3"><div><CardTitle>Informations sensibles</CardTitle><CardDescription>Réservées à la vérification et jamais exposées automatiquement.</CardDescription></div><Badge variant={session.user.accountStatus === "VERIFIED" ? "success" : "warning"}>{statusLabels[session.user.accountStatus]}</Badge></div></CardHeader><CardContent className="space-y-4">
            {["Document de vérification fictif.pdf", "Attestation institutionnelle fictive.pdf"].map((document) => <div key={document} className="flex items-center justify-between rounded-xl border p-4"><div><p className="text-sm font-semibold">{document}</p><p className="mt-1 text-xs text-muted-foreground">Document privé · métadonnées uniquement</p></div><Badge variant="outline">Privé</Badge></div>)}
            <p className="rounded-xl bg-warning/8 p-4 text-sm leading-6 text-warning">Le statut critique ne peut pas être modifié par ce compte. Seule l’administration HERITIA peut vérifier, suspendre ou demander une révision.</p>
          </CardContent></Card> : null}
        </form>
      </div>
    </div>
  );
}

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) { return <div className="space-y-2"><Label htmlFor={id}>{label}</Label>{children}</div>; }
function SaveButton() { return <Button type="submit"><Save />Enregistrer</Button>; }
function Preference({ id, name, label, description, checked }: { id: string; name: string; label: string; description: string; checked: boolean }) { return <label htmlFor={id} className="flex cursor-pointer items-start gap-3 rounded-xl border p-4"><Checkbox id={id} name={name} defaultChecked={checked} /><span><span className="block text-sm font-semibold">{label}</span><span className="mt-1 block text-xs leading-5 text-muted-foreground">{description}</span></span></label>; }
