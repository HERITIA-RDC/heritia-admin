import { ArrowLeft, ShieldX } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/features/authentication/use-auth";
import { Button } from "@/shared/components/ui/button";

export function UnauthorizedPage() {
  const navigate = useNavigate();
  const { activeMembership } = useAuth();

  return (
    <main className="grid min-h-screen place-items-center bg-background px-5 py-12">
      <section className="max-w-lg text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-destructive/10 text-destructive"><ShieldX /></span>
        <p className="mt-6 text-xs font-bold tracking-[0.18em] text-destructive uppercase">Accès refusé</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Cette action n’est pas autorisée dans cet espace de travail.</h1>
        <p className="mt-4 leading-7 text-muted-foreground">Votre contexte actif est « {activeMembership?.workspace.name ?? "inconnu"} ». Vous pouvez revenir en arrière ou choisir un autre espace de travail depuis la navigation.</p>
        <Button className="mt-7" onClick={() => navigate(-1)}><ArrowLeft /> Retour à la page précédente</Button>
      </section>
    </main>
  );
}
