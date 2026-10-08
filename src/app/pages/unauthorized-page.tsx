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
        <p className="mt-6 text-xs font-bold tracking-[0.18em] text-destructive uppercase">Access denied</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">This action is not allowed in the current workspace.</h1>
        <p className="mt-4 leading-7 text-muted-foreground">Your active context is “{activeMembership?.workspace.name ?? "unknown"}”. Go back or choose another workspace from the navigation.</p>
        <Button className="mt-7" onClick={() => navigate(-1)}><ArrowLeft /> Back to previous page</Button>
      </section>
    </main>
  );
}
