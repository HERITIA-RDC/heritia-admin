import { Activity, ArrowRight, Building2, FileCheck2, FileText, GraduationCap, Landmark, Microscope, ShieldAlert, Trees, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { getWorkspaceHome } from "@/app/router/workspace-routing";
import { useAuth } from "@/features/authentication/use-auth";
import { resourceDefinitions } from "@/features/dashboard/resource-definitions";
import { StatCard } from "@/shared/components/data-display/stat-card";
import { StatusBadge } from "@/shared/components/feedback/status-badge";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";

export function DashboardPage() {
  const { activeMembership, session } = useAuth();
  if (!activeMembership || !session) return null;
  const home = getWorkspaceHome(activeMembership.workspace);
  const isPlatform = activeMembership.workspace.type === "HERITIA";
  const articles = resourceDefinitions.articles.records;
  const verifications = resourceDefinitions.verification.records;
  const contextStats = {
    HERITIA: [
      ["Contenus actifs", "128", FileText],
      ["À examiner", "14", FileCheck2],
      ["Institutions", "26", Building2],
      ["Alertes", "3", ShieldAlert],
    ],
    SCHOOL: [
      ["Équipe", "18", Users],
      ["Contenus pédagogiques", "34", GraduationCap],
      ["Expéditions", "7", FileText],
      ["Vérification", "Complète", FileCheck2],
    ],
    UNIVERSITY: [
      ["Chercheurs", "42", Microscope],
      ["Publications", "68", FileText],
      ["Contributions", "11", FileCheck2],
      ["Collaborations", "6", Users],
    ],
    MUSEUM: [
      ["Collections", "18", Landmark],
      ["Objets catalogués", "426", FileCheck2],
      ["Expositions", "4", FileText],
      ["Médias à revoir", "9", ShieldAlert],
    ],
    NATIONAL_PARK: [
      ["Espèces", "286", Trees],
      ["Observations", "34", FileCheck2],
      ["Programmes", "8", FileText],
      ["Contributions", "12", Users],
    ],
    EXPERT: [
      ["Contributions", "12", FileText],
      ["Publications", "5", FileCheck2],
      ["Sources", "48", Microscope],
      ["Documents", "Vérifiés", ShieldAlert],
    ],
  } as const;
  const stats = contextStats[activeMembership.workspace.type];
  const statTones = ["primary", "neutral", "warning", "info"] as const;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={isPlatform ? "Administration centrale" : "Espace de travail institutionnel"} title={`Bonjour, ${session.user.name.split(" ")[0]}`} description={`Voici les activités utiles pour ${activeMembership.workspace.name}. Les indicateurs sont issus de données de démonstration clairement isolées.`} actions={<Button asChild><Link to={isPlatform ? "/admin/articles" : `${home}/content`}>Voir les contenus <ArrowRight /></Link></Button>} />
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Indicateurs principaux">
        {stats.map(([label, value, icon], index) => (
          <StatCard
            key={label}
            label={label}
            value={value}
            detail={index === 0 ? "Vue de démonstration" : "Espace de travail actif"}
            trend={index === 3 ? "down" : "up"}
            tone={statTones[index]}
            icon={icon}
          />
        ))}
      </section>
      <div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
        <Card className="overflow-hidden">
          <CardHeader><CardTitle>Travail prioritaire</CardTitle><CardDescription>Éléments qui attendent une décision ou une contribution.</CardDescription></CardHeader>
          <CardContent className="space-y-3 p-5 pt-2">
            {[...articles.slice(0, 2), ...verifications.slice(0, 1)].map((item) => (
              <div key={item.id} className="flex flex-col gap-3 rounded-xl border p-3 transition-colors hover:border-primary/20 hover:bg-secondary/20 sm:flex-row sm:items-center">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-warning/10 text-warning"><Activity className="size-4" /></span>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{item.title}</p><p className="mt-1 text-xs text-muted-foreground">{item.detail}</p></div>
                <StatusBadge status={item.status} />
              </div>
            ))}
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardHeader><CardTitle>Contexte actif</CardTitle><CardDescription>Les accès changent avec l’espace de travail.</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl border border-primary/10 bg-secondary/75 p-4"><p className="text-xs font-semibold tracking-wider text-primary uppercase">Espace de travail</p><p className="mt-2 font-semibold">{activeMembership.workspace.name}</p><p className="mt-1 text-xs text-muted-foreground">{activeMembership.workspace.scope}</p></div>
            <div><p className="text-sm font-semibold">Rôles actifs</p><ul className="mt-2 space-y-2 text-sm text-muted-foreground">{activeMembership.roles.map((role) => <li key={role.id} className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-primary" />{role.name}</li>)}</ul></div>
            <p className="text-xs leading-5 text-muted-foreground">Le frontend adapte l’expérience. HERITIA API restera l’autorité finale pour chaque action.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
