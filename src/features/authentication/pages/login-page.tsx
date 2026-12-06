import {
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  UserRoundCheck,
} from "lucide-react";
import { type FormEvent, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { getWorkspaceHome } from "@/app/router/workspace-routing";
import { PublicAuthLayout } from "@/features/authentication/components/public-auth-layout";
import {
  isAccountActive,
  isApiAuthenticationEnabled,
} from "@/features/authentication/auth.service";
import { useAuth } from "@/features/authentication/use-auth";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";

export function LoginPage() {
  const { session, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const apiAuthentication = isApiAuthenticationEnabled();

  if (session) {
    return (
      <Navigate
        to={isAccountActive(session.user.accountStatus)
          ? getWorkspaceHome(session.user.memberships[0].workspace)
          : "/access-status"}
        replace
      />
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);

    try {
      const nextSession = await login({
        identifier: String(form.get("identifier") ?? ""),
        password: String(form.get("password") ?? ""),
      });
      const requestedPath = (location.state as { from?: string } | null)?.from;
      navigate(
        isAccountActive(nextSession.user.accountStatus)
          ? requestedPath
            ?? getWorkspaceHome(nextSession.user.memberships[0].workspace)
          : "/access-status",
        { replace: true },
      );
    } catch (loginError) {
      setError(
        loginError instanceof Error
          ? loginError.message
          : "Connexion impossible.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <PublicAuthLayout
      eyebrow="Espace sécurisé"
      title="Connexion à HERITIA Admin"
      description="Accédez uniquement aux outils autorisés pour votre institution, votre profession et votre état de validation."
    >
      <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
        <div className="space-y-2">
          <Label htmlFor="identifier">Nom d'utilisateur administratif</Label>
          <div className="relative">
            <KeyRound
              className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="identifier"
              name="identifier"
              className="pl-9"
              placeholder="votre-identifiant.heritia.org"
              defaultValue={apiAuthentication ? "" : "admin.heritia.org"}
              autoComplete="username"
              spellCheck={false}
              required
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Format attendu : nom-autorisé.heritia.org
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="password">Mot de passe</Label>
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Mot de passe oublié ?
            </Link>
          </div>
          <div className="relative">
            <LockKeyhole
              className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              className="px-9"
              defaultValue={apiAuthentication ? "" : "HeritiaDemo2026!"}
              autoComplete="current-password"
              minLength={8}
              required
              aria-describedby={error ? "login-error" : undefined}
              aria-invalid={Boolean(error)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              className="absolute top-1/2 right-1 grid size-10 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={showPassword
                ? "Masquer le mot de passe"
                : "Afficher le mot de passe"}
            >
              {showPassword
                ? <EyeOff className="size-4" />
                : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        {error ? (
          <p
            id="login-error"
            role="alert"
            className="rounded-lg border border-destructive/15 bg-destructive/5 p-3 text-sm text-destructive"
          >
            {error}
          </p>
        ) : null}

        <Button
          type="submit"
          className="w-full"
          size="lg"
          loading={loading}
          loadingLabel="Connexion en cours"
        >
          Se connecter
          <ArrowRight />
        </Button>
      </form>

      <div className="mt-8 border-t pt-6">
        <p className="text-sm font-semibold">Rejoindre HERITIA</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Les comptes centraux HERITIA ne sont jamais créés par inscription
          publique.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Link
            to="/register/institution"
            className="group rounded-xl border p-4 transition-colors hover:border-primary/35 hover:bg-secondary/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Building2 className="size-5 text-primary" aria-hidden="true" />
            <span className="mt-3 block text-sm font-semibold">
              Créer votre institution
            </span>
            <span className="mt-1 block text-xs leading-5 text-muted-foreground">
              École, université, musée, parc ou communauté.
            </span>
          </Link>
          <Link
            to="/register/professional"
            className="group rounded-xl border p-4 transition-colors hover:border-primary/35 hover:bg-secondary/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <UserRoundCheck className="size-5 text-primary" aria-hidden="true" />
            <span className="mt-3 block text-sm font-semibold">
              Demander un accès professionnel
            </span>
            <span className="mt-1 block text-xs leading-5 text-muted-foreground">
              Enseignant, chercheur ou spécialiste du patrimoine.
            </span>
          </Link>
        </div>
      </div>
    </PublicAuthLayout>
  );
}
