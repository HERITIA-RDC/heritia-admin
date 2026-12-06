import { Activity, ArrowRight, Award, Building2, Compass, FileCheck2, FileText, GraduationCap, Landmark, Microscope, Network, Send, ShieldAlert, Trees, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { getWorkspaceHome } from "@/app/router/workspace-routing";
import { useAuth } from "@/features/authentication/use-auth";
import { resourceDefinitions } from "@/features/dashboard/resource-definitions";
import { communityMocks } from "@/mocks/communities.mock";
import { expeditionMocks } from "@/mocks/expeditions.mock";
import { institutionMocks } from "@/mocks/institutions.mock";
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
      ["Utilisateurs", "1 253", Users, "/admin/users"],
      ["En attente d’examen", "14", FileCheck2, "/admin/validation?status=SUBMITTED"],
      ["Institutions", "26", Building2, "/admin/institutions"],
      ["Alertes", "3", ShieldAlert, "/admin/notifications?filter=UNREAD"],
    ],
    SCHOOL: [
      ["Équipe", "18", Users, `${home}/team`],
      ["Joueurs", "184", GraduationCap, `${home}/players`],
      ["Expéditions", "7", FileText, `${home}/expeditions`],
      ["Vérification", "Terminée", FileCheck2, `${home}/verification`],
    ],
    UNIVERSITY: [
      ["Chercheurs", "42", Microscope, `${home}/team`],
      ["Joueurs", "428", Users, `${home}/players`],
      ["Contributions", "11", FileCheck2, `${home}/contributions`],
      ["Expéditions", "6", FileText, `${home}/expeditions`],
    ],
    MUSEUM: [
      ["Collections", "18", Landmark, `${home}/collections`],
      ["Joueurs", "34", Users, `${home}/players`],
      ["Contributions", "4", FileText, `${home}/contributions`],
      ["Médias à examiner", "9", ShieldAlert, `${home}/content`],
    ],
    NATIONAL_PARK: [
      ["Espèces", "286", Trees, `${home}/nature`],
      ["Joueurs", "57", Users, `${home}/players`],
      ["Expéditions", "8", FileText, `${home}/expeditions`],
      ["Contributions", "12", FileCheck2, `${home}/contributions`],
    ],
    COMMUNITY: [
      ["Membres", "184", Users, `${home}/members`],
      ["Joueurs", "76", GraduationCap, `${home}/players`],
      ["Défis", "2", ShieldAlert, `${home}/community`],
      ["Expéditions", "4", FileText, `${home}/expeditions`],
    ],
    EXPERT: [
      ["Contributions", "12", FileText, `${home}/contributions`],
      ["Publications", "5", FileCheck2, `${home}/contributions?status=PUBLISHED`],
      ["Sources", "48", Microscope, `${home}/contributions`],
      ["Documents", "Vérifiés", ShieldAlert, `${home}/documents`],
    ],
  } as const;
  const stats = contextStats[activeMembership.workspace.type];
  const statTones = ["primary", "neutral", "warning", "info"] as const;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={isPlatform ? "Administration centrale" : "Espace institutionnel"} title={`Bienvenue, ${session.user.name.split(" ")[0]}`} description={`Retrouvez les activités prioritaires de ${activeMembership.workspace.name}. Tous les indicateurs correspondent à des données de démonstration isolées.`} actions={<Button asChild><Link to={isPlatform ? "/admin/articles" : `${home}/content`}>Voir les contenus <ArrowRight /></Link></Button>} />
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Indicateurs clés">
        {stats.map(([label, value, icon, href], index) => (
          <StatCard
            key={label}
            label={label}
            value={value}
            detail={index === 0 ? "Vue de démonstration" : "Espace actif"}
            trend={index === 3 ? "down" : "up"}
            tone={statTones[index]}
            icon={icon}
            href={href}
          />
        ))}
      </section>
      {isPlatform ? (
        <section className="rounded-2xl border border-earth/25 bg-earth-soft p-5 sm:p-6" aria-labelledby="workflow-title">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-earth-deep uppercase">Gouvernance centrale</p>
            <h2 id="workflow-title" className="mt-2 text-xl font-semibold">De la contribution à la progression culturelle</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Les institutions, experts et communautés produisent ou administrent. HERITIA valide et publie officiellement lorsque le circuit l’exige.</p>
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            <WorkflowStep icon={Network} title="Produire et soumettre" detail="Institutions · Experts · Communautés" />
            <WorkflowStep icon={Send} title="Valider et publier" detail="Contrôle central HERITIA" />
            <WorkflowStep icon={Award} title="Faire progresser" detail="Quiz · Expéditions · Badges · Passeport" />
          </div>
        </section>
      ) : null}
      <div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
        <Card className="overflow-hidden">
          <CardHeader><CardTitle>Travail prioritaire</CardTitle><CardDescription>Éléments en attente d’une décision ou d’une contribution.</CardDescription></CardHeader>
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
          <CardHeader><CardTitle>Contexte actif</CardTitle><CardDescription>Les accès s’adaptent à l’espace de travail sélectionné.</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl border border-info/15 bg-petrol-soft p-4"><p className="text-xs font-semibold tracking-wider text-petrol uppercase">Espace de travail</p><p className="mt-2 font-semibold">{activeMembership.workspace.name}</p><p className="mt-1 text-xs text-muted-foreground">{activeMembership.workspace.scope}</p></div>
            <div><p className="text-sm font-semibold">Rôles actifs</p><ul className="mt-2 space-y-2 text-sm text-muted-foreground">{activeMembership.roles.map((role) => <li key={role.id} className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-primary" />{role.name}</li>)}</ul></div>
            <p className="text-xs leading-5 text-muted-foreground">L’interface s’adapte à votre rôle. L’API HERITIA restera l’autorité finale pour chaque action.</p>
          </CardContent>
        </Card>
      </div>
      {isPlatform ? (
        <section aria-labelledby="ecosystem-title">
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div><h2 id="ecosystem-title" className="text-lg font-semibold">Écosystème en activité</h2><p className="mt-1 text-sm text-muted-foreground">Aperçu des structures, parcours et collectifs suivis par HERITIA.</p></div>
            <Button asChild variant="outline" size="sm"><Link to="/admin/institutions">Explorer l’écosystème <ArrowRight /></Link></Button>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <EcosystemCard icon={Building2} eyebrow="Institution vérifiée" title={institutionMocks[0].name} description={institutionMocks[0].description} stats={[`${institutionMocks[0].members} membres`, `${institutionMocks[0].contributions} contributions`]} href="/admin/institutions" />
            <EcosystemCard icon={Compass} eyebrow="Expédition publiée" title={expeditionMocks[0].title} description={expeditionMocks[0].subtitle} stats={[`${expeditionMocks[0].participants.length} participants`, `${expeditionMocks[0].reward.points} points`]} href={`/admin/expeditions/${expeditionMocks[0].id}`} />
            <EcosystemCard icon={Users} eyebrow="Communauté active" title={communityMocks[0].name} description={communityMocks[0].description} stats={[`${communityMocks[0].memberCount} membres`, `${communityMocks[0].expeditionCount} expéditions`]} href="/admin/communities" />
          </div>
        </section>
      ) : null}
    </div>
  );
}

function WorkflowStep({ icon: Icon, title, detail }: { icon: typeof Network; title: string; detail: string }) {
  return <div className="rounded-xl border border-earth/15 bg-white/72 p-4"><Icon className="size-5 text-primary" /><p className="mt-3 text-sm font-semibold">{title}</p><p className="mt-1 text-xs text-muted-foreground">{detail}</p></div>;
}

function EcosystemCard({ icon: Icon, eyebrow, title, description, stats, href }: { icon: typeof Building2; eyebrow: string; title: string; description: string; stats: readonly string[]; href: string }) {
  return <Link to={href} className="group rounded-2xl border bg-card p-5 transition-colors hover:border-primary/35 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/25"><div className="flex items-start justify-between gap-3"><span className="grid size-10 place-items-center rounded-xl bg-petrol-soft text-petrol"><Icon className="size-5" /></span><ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" /></div><p className="mt-5 text-xs font-semibold tracking-[0.08em] text-primary uppercase">{eyebrow}</p><h3 className="mt-2 text-lg font-semibold">{title}</h3><p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{description}</p><div className="mt-4 flex flex-wrap gap-2">{stats.map((stat) => <span key={stat} className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">{stat}</span>)}</div></Link>;
}
