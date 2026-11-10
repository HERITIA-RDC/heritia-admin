import { Eye, EyeOff, Landmark, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import loginVisualOne from "@/assets/images/Business Management.jpg";
import loginVisualTwo from "@/assets/images/ensemble.jpg";
import loginVisualThree from "@/assets/images/download.jpg";
import heritiaLogo from "@/assets/logos/logo-Herita2.png";
import { getWorkspaceHome } from "@/app/router/workspace-routing";
import { isApiAuthenticationEnabled } from "@/features/authentication/auth.service";
import { useAuth } from "@/features/authentication/use-auth";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";

const loginVisuals = [
  loginVisualOne,
  loginVisualTwo,
  loginVisualThree,
] as const;

export function LoginPage() {
  const { session, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState(0);
  const [failedImages, setFailedImages] = useState<readonly number[]>([]);
  const apiAuthentication = isApiAuthenticationEnabled();

  useEffect(() => {
    const availableImages = loginVisuals
      .map((_, index) => index)
      .filter((index) => !failedImages.includes(index));
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Alterne les visuels lentement sans imposer de mouvement
    // aux personnes qui ont réduit les animations du système.
    if (reduceMotion || availableImages.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveImage((current) => {
        const currentPosition = availableImages.indexOf(current);
        return availableImages[(currentPosition + 1) % availableImages.length];
      });
    }, 8000);

    return () => window.clearInterval(timer);
  }, [failedImages]);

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
    <main className="grid min-h-screen bg-card lg:grid-cols-[1.08fr_0.92fr]">
      <aside className="relative min-h-56 overflow-hidden bg-earth-soft text-white lg:min-h-screen">
        {loginVisuals.map((visual, index) => (
          failedImages.includes(index) ? null : (
            <img
              key={visual}
              src={visual}
              alt=""
              aria-hidden="true"
              loading={index === 0 ? "eager" : "lazy"}
              className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-[1400ms] motion-reduce:transition-none ${activeImage === index ? "scale-100 opacity-100" : "scale-[1.015] opacity-0"}`}
              onError={() => {
                setFailedImages((current) => current.includes(index) ? current : [...current, index]);
                setActiveImage((index + 1) % loginVisuals.length);
              }}
            />
          )
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B3C5D]/85 via-[#1E3A8A]/25 to-white/5" />
        <div className="relative flex h-full min-h-56 flex-col justify-between p-5 sm:p-8 lg:p-12">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-white/94">
              <img src={heritiaLogo} alt="Logo HERITIA" className="size-9 object-contain" />
            </span>
            <div>
              <p className="font-bold tracking-tight">HERITIA</p>
              <p className="text-[11px] font-semibold tracking-[0.16em] text-white/80 uppercase">Administration</p>
            </div>
          </div>
          <div className="hidden max-w-xl lg:block">
            <span className="grid size-11 place-items-center rounded-xl border border-white/30 bg-white/15 text-white">
              <Landmark className="size-5" aria-hidden="true" />
            </span>
            <p className="mt-7 text-4xl font-semibold leading-tight tracking-[-0.04em]">Gouverner la mémoire, préserver la provenance.</p>
            <p className="mt-5 max-w-lg text-base leading-7 text-white/82">HERITIA relie institutions, experts et communautés dans des circuits vérifiables, jusqu’à la publication officielle et à la progression culturelle.</p>
          </div>
          <div className="hidden items-center justify-between gap-4 lg:flex">
            <p className="text-xs text-white/72">Mémoire · Connaissance · Transmission</p>
            <div className="flex gap-1.5" aria-hidden="true">
              {loginVisuals.map((_, index) => (
                <span
                  key={index}
                  className={`h-1.5 rounded-full transition-[width,background-color] motion-reduce:transition-none ${activeImage === index ? "w-7 bg-white" : "w-1.5 bg-white/45"}`}
                />
              ))}
            </div>
          </div>
        </div>
      </aside>

      <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-14">
        <div className="w-full max-w-md">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">Espace sécurisé</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">Connexion à HERITIA Admin</h1>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">Accédez aux outils de gouvernance, de validation et de publication autorisés pour vos espaces de travail.</p>
          </div>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
            <div className="space-y-2">
              <Label htmlFor="email">Adresse e-mail</Label>
              <div className="relative">
                <Mail className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input id="email" name="email" type="email" className="pl-9" defaultValue={apiAuthentication ? "admin@heritia.local" : "admin@demo.heritia.invalid"} autoComplete="username" required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Mot de passe</Label>
              <div className="relative">
                <LockKeyhole className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input id="password" name="password" type={showPassword ? "text" : "password"} className="px-9" defaultValue={apiAuthentication ? "Admin1234!" : "HeritiaDemo2026!"} autoComplete="current-password" minLength={6} required aria-describedby={error ? "login-error" : undefined} aria-invalid={Boolean(error)} />
                <button type="button" onClick={() => setShowPassword((visible) => !visible)} className="absolute top-1/2 right-1 grid size-10 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}>
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>
            {error ? <p id="login-error" role="alert" className="rounded-lg border border-destructive/15 bg-destructive/5 p-3 text-sm text-destructive">{error}</p> : null}
            <Button type="submit" className="w-full" size="lg" loading={loading} loadingLabel="Connexion en cours">Se connecter</Button>
          </form>

          <div className="mt-6 rounded-xl border border-earth/20 bg-earth-soft p-4 text-sm">
            <p className="flex items-center gap-2 font-semibold text-earth-deep"><ShieldCheck className="size-4" />{apiAuthentication ? "Environnement API local" : "Environnement de démonstration"}</p>
            <p className="mt-1 leading-6 text-muted-foreground">{apiAuthentication ? "La connexion est vérifiée par l’API HERITIA et la session est enregistrée dans PostgreSQL." : <>Les identifiants présents dans <span className="font-medium text-foreground">public/cles.json</span> ouvrent une session locale. Aucun mot de passe n’est conservé dans la session.</>}</p>
          </div>
        </div>
      </section>
    </main>
  );
}
