import { CheckCircle2 } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { adminAccessService } from "@/features/authentication/admin-access.service";
import { PasswordField } from "@/features/authentication/components/password-field";
import { PublicAuthLayout } from "@/features/authentication/components/public-auth-layout";
import { evaluatePassword } from "@/features/authentication/password-policy";
import { Button } from "@/shared/components/ui/button";

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [loading, setLoading] = useState(false);
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = evaluatePassword(password);

    if (!token) {
      setError("Le lien de réinitialisation est incomplet ou invalide.");
      return;
    }
    if (!result.isValid) {
      setError(result.errors[0] ?? "Le mot de passe n'est pas valide.");
      return;
    }
    if (password !== confirmation) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      await adminAccessService.resetPassword(token, password, confirmation);
      setComplete(true);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "La réinitialisation a échoué.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <PublicAuthLayout
      eyebrow="Lien sécurisé"
      title="Définir un nouveau mot de passe"
      description="Le lien est temporaire et ne peut être utilisé qu'une seule fois. Toutes les sessions actives seront révoquées."
    >
      {complete ? (
        <div className="mt-8 rounded-2xl border p-6">
          <CheckCircle2 className="size-8 text-success" aria-hidden="true" />
          <h2 className="mt-4 font-semibold">Mot de passe mis à jour</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Vous pouvez maintenant vous connecter avec le nouveau mot de passe.
          </p>
          <Button asChild className="mt-6 w-full"><Link to="/login">Se connecter</Link></Button>
        </div>
      ) : (
        <form className="mt-8 space-y-5" onSubmit={submit}>
          <PasswordField
            id="reset-password"
            label="Nouveau mot de passe"
            value={password}
            onChange={setPassword}
          />
          <PasswordField
            id="reset-confirmation"
            label="Confirmer le mot de passe"
            value={confirmation}
            showStrength={false}
            showRules={false}
            onChange={setConfirmation}
            error={confirmation && password !== confirmation
              ? "Les deux mots de passe ne correspondent pas."
              : undefined}
          />
          {error ? <p role="alert" className="rounded-lg border border-destructive/15 bg-destructive/5 p-3 text-sm text-destructive">{error}</p> : null}
          <Button type="submit" className="w-full" loading={loading} loadingLabel="Mise à jour en cours">Enregistrer le nouveau mot de passe</Button>
        </form>
      )}
    </PublicAuthLayout>
  );
}
