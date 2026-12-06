import { Landmark, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import loginVisual from "@/assets/images/Business Management.jpg";
import heritiaLogo from "@/assets/logos/logo-Herita2.png";
import { cn } from "@/shared/utils/cn";
import { institutionalRoutes as routes } from "@/features/institutional/routes";

interface PublicAuthLayoutProps {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  wide?: boolean;
}

export function PublicAuthLayout({
  eyebrow,
  title,
  description,
  children,
  wide = false,
}: PublicAuthLayoutProps) {
  const linkLanguage = window.localStorage.getItem("heritia:public-language") === "en" ? "en" : "fr";
  return (
    <main className="grid min-h-screen bg-card lg:grid-cols-[0.82fr_1.18fr]">
      <aside className="relative min-h-48 overflow-hidden bg-navy text-white lg:min-h-screen">
        <img
          src={loginVisual}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/82 to-navy/35" />
        <div className="relative flex h-full min-h-48 flex-col justify-between p-5 sm:p-8 lg:p-10 xl:p-12">
          <Link
            to="/login"
            className="flex w-fit items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          >
            <span className="grid size-11 place-items-center rounded-xl bg-white/95">
              <img
                src={heritiaLogo}
                alt="Logo HERITIA"
                className="size-9 object-contain"
              />
            </span>
            <span>
              <span className="block font-bold tracking-tight">HERITIA</span>
              <span className="block text-[11px] font-semibold tracking-[0.16em] text-white/75 uppercase">
                Administration
              </span>
            </span>
          </Link>

          <div className="hidden max-w-md lg:block">
            <span className="grid size-11 place-items-center rounded-xl border border-white/25 bg-white/10">
              <Landmark className="size-5" aria-hidden="true" />
            </span>
            <p className="mt-6 text-3xl font-semibold leading-tight tracking-[-0.035em] xl:text-4xl">
              Gouverner la mémoire, préserver la provenance.
            </p>
            <p className="mt-4 text-sm leading-7 text-white/75">
              Un accès vérifié pour les institutions et les professionnels qui
              contribuent à la mémoire culturelle de la RDC.
            </p>
          </div>

          <p className="hidden items-center gap-2 text-xs text-white/65 lg:flex">
            <ShieldCheck className="size-4" aria-hidden="true" />
            Accès administratif contrôlé et traçable
          </p>
        </div>
      </aside>

      <section className="flex items-start justify-center px-5 py-9 sm:px-8 lg:min-h-screen lg:items-center lg:px-12 lg:py-12">
        <div className={cn("w-full", wide ? "max-w-4xl" : "max-w-md")}>
          <header>
            <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">
              {eyebrow}
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
              {title}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground">
              {description}
            </p>
          </header>
          {children}
          <nav className="mt-8 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 border-t border-border pt-5 text-center text-[11px] leading-5 text-muted-foreground" aria-label={linkLanguage === "fr" ? "Liens institutionnels" : "Institutional links"}>
            {routes.map((route, index) => (
              <span key={route.key} className="inline-flex items-center gap-2">
                {index > 0 && <span aria-hidden="true" className="text-border">·</span>}
                <Link to={route.path} className="rounded-sm hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">{route[linkLanguage]}</Link>
              </span>
            ))}
          </nav>
        </div>
      </section>
    </main>
  );
}
