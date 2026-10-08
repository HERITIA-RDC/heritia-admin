import { Compass } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/shared/components/ui/button";

export function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-background px-5 py-12 text-center">
      <section className="max-w-lg">
        <Compass className="mx-auto size-12 text-primary" />
        <p className="mt-6 text-xs font-bold tracking-[0.18em] text-primary uppercase">Erreur 404</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Cette page n’existe pas.</h1>
        <p className="mt-4 leading-7 text-muted-foreground">Le lien est peut-être obsolète ou la ressource a été déplacée.</p>
        <Button asChild className="mt-7"><Link to="/admin">Revenir au tableau de bord</Link></Button>
      </section>
    </main>
  );
}
