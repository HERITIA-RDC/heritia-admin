import { ArrowLeft, MailCheck } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { adminAccessService } from "@/features/authentication/admin-access.service";
import { PublicAuthLayout } from "@/features/authentication/components/public-auth-layout";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";

export function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);

    try {
      await adminAccessService.forgotPassword(
        String(form.get("identifier") ?? ""),
      );
      setSent(true);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "La demande n'a pas pu être transmise.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <PublicAuthLayout
      eyebrow="Récupération du compte"
      title="Réinitialiser le mot de passe"
      description="Indiquez votre identifiant administratif ou l'adresse e-mail vérifiée associée au compte."
    >
      {sent ? (
        <div className="mt-8 rounded-2xl border p-6">
          <MailCheck className="size-8 text-primary" aria-hidden="true" />
          <h2 className="mt-4 font-semibold">Vérifiez votre messagerie</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Si un compte correspond à ces informations, HERITIA a envoyé un
            lien temporaire à usage unique. Cette réponse reste volontairement
            identique lorsqu'un compte n'existe pas.
          </p>
          <Button asChild variant="outline" className="mt-6 w-full">
            <Link to="/login"><ArrowLeft /> Revenir à la connexion</Link>
          </Button>
        </div>
      ) : (
        <form className="mt-8 space-y-5" onSubmit={submit}>
          <div className="space-y-2">
            <Label htmlFor="recovery-identifier">Identifiant ou e-mail</Label>
            <Input
              id="recovery-identifier"
              name="identifier"
              placeholder="votre-identifiant.heritia.org"
              autoComplete="username"
              required
            />
          </div>
          {error ? <p role="alert" className="rounded-lg border border-destructive/15 bg-destructive/5 p-3 text-sm text-destructive">{error}</p> : null}
          <Button type="submit" className="w-full" loading={loading} loadingLabel="Envoi en cours">
            Envoyer le lien sécurisé
          </Button>
          <Button asChild variant="ghost" className="w-full">
            <Link to="/login"><ArrowLeft /> Revenir à la connexion</Link>
          </Button>
        </form>
      )}
    </PublicAuthLayout>
  );
}
