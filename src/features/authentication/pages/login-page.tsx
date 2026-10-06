import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import heritiaLogo from "@/assets/logos/logo-Herita2.png";
import { getWorkspaceHome } from "@/app/router/workspace-routing";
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

  if (session) {
    return <Navigate to={getWorkspaceHome(session.user.memberships[0].workspace)} replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);

    try {
      const nextSession = await login({
        email: String(form.get("email") ?? ""),
        password: String(form.get("password") ?? ""),
      });
      const requestedPath = (location.state as { from?: string } | null)?.from;
      navigate(
        requestedPath
          ?? getWorkspaceHome(nextSession.user.memberships[0].workspace),
        { replace: true },
      );
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Connexion impossible.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-card lg:grid-cols-[1fr_1.05fr]">
      <section className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-3">
            <img src={heritiaLogo} alt="" className="size-11 object-contain" />
            <div>
              <p className="text-lg font-bold tracking-tight">HERITIA</p>
              <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">Administration</p>
            </div>
          </div>

          <div className="mt-12">
            <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">Espace sécurisé</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">Bienvenue dans HERITIA Admin</h1>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">Accédez aux outils de gestion, de vérification et de publication autorisés dans vos espaces de travail.</p>
          </div>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="email">Adresse e-mail</Label>
              <div className="relative">
                <Mail className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input id="email" name="email" type="email" className="pl-9" defaultValue="admin@demo.heritia.invalid" autoComplete="username" required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Mot de passe</Label>
              <div className="relative">
                <LockKeyhole className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input id="password" name="password" type={showPassword ? "text" : "password"} className="px-9" defaultValue="HeritiaDemo2026!" autoComplete="current-password" minLength={6} required aria-describedby={error ? "login-error" : undefined} aria-invalid={Boolean(error)} />
                <button type="button" onClick={() => setShowPassword((visible) => !visible)} className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}>
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>
            {error ? <p id="login-error" role="alert" className="rounded-lg bg-destructive/8 p-3 text-sm text-destructive">{error}</p> : null}
            <Button type="submit" className="w-full" size="lg" loading={loading} loadingLabel="Connexion…">Se connecter</Button>
          </form>

          <div className="mt-6 rounded-xl border border-primary/15 bg-secondary/60 p-4 text-sm">
            <p className="font-semibold">Environnement de démonstration</p>
            <p className="mt-1 leading-6 text-muted-foreground">Les identifiants fictifs de <span className="font-medium">public/cles.json</span> ouvrent une session locale. Aucun mot de passe n’est enregistré dans la session.</p>
          </div>
        </div>
      </section>

      <aside className="relative hidden overflow-hidden bg-[#123f27] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -top-24 -right-24 size-96 rounded-full border border-white/10" />
        <div className="absolute right-12 bottom-24 size-56 rounded-full border border-white/10" />
        <p className="relative text-sm font-semibold tracking-[0.16em] text-white/65 uppercase">Mémoire · Connaissance · Transmission</p>
        <div className="relative max-w-xl">
          <ShieldCheck className="size-10 text-[#a8d8b8]" />
          <p className="mt-8 text-4xl font-semibold leading-tight tracking-[-0.04em]">Une plateforme commune pour structurer et préserver la mémoire.</p>
          <p className="mt-5 max-w-lg text-base leading-7 text-white/70">HERITIA Admin relie les équipes éditoriales, les institutions et les experts autour de workflows traçables.</p>
        </div>
        <p className="relative text-xs text-white/45">HERITIA · République démocratique du Congo</p>
      </aside>
    </main>
  );
}
