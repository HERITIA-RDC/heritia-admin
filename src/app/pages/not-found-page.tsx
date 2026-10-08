import { Compass } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/shared/components/ui/button";

export function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-background px-5 py-12 text-center">
      <section className="max-w-lg">
        <Compass className="mx-auto size-12 text-primary" />
        <p className="mt-6 text-xs font-bold tracking-[0.18em] text-primary uppercase">Error 404</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">This page does not exist.</h1>
        <p className="mt-4 leading-7 text-muted-foreground">The link may be outdated, or the resource may have moved.</p>
        <Button asChild className="mt-7"><Link to="/admin">Back to dashboard</Link></Button>
      </section>
    </main>
  );
}
