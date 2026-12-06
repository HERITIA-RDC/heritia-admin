import { Activity, ArrowRight, Award, Building2, Compass, FileCheck2, FileText, GraduationCap, Landmark, Microscope, Network, Send, ShieldAlert, Trees, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getWorkspaceHome } from "@/app/router/workspace-routing";
import { useAuth } from "@/features/authentication/use-auth";
import { communityService } from "@/services/communities/community.service";
import { contributionService } from "@/services/contributions/contribution.service";
import { expeditionService } from "@/services/expeditions/expedition.service";
import { institutionService } from "@/services/institutions/institution.service";
import { playerService } from "@/services/players/player.service";
import { resourceService } from "@/services/resources/resource.service";
import { userService } from "@/services/users/user.service";
import { StatCard } from "@/shared/components/data-display/stat-card";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { StatusBadge, type ContentStatus } from "@/shared/components/feedback/status-badge";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";

export function DashboardPage() {
  const { activeMembership, session } = useAuth();
  const [, setVersion] = useState(0);
  useEffect(() => {
    const refresh = () => setVersion((value) => value + 1);
    window.addEventListener("heritia:contributions-updated", refresh);
    window.addEventListener("heritia:expeditions-updated", refresh);
    window.addEventListener("heritia:institutions-updated", refresh);
    window.addEventListener("heritia:communities-updated", refresh);
    window.addEventListener("heritia:players-updated", refresh);
    window.addEventListener("heritia:users-updated", refresh);
    window.addEventListener("heritia:resources-updated", refresh);
    return () => {
      window.removeEventListener("heritia:contributions-updated", refresh);
      window.removeEventListener("heritia:expeditions-updated", refresh);
      window.removeEventListener("heritia:institutions-updated", refresh);
      window.removeEventListener("heritia:communities-updated", refresh);
      window.removeEventListener("heritia:players-updated", refresh);
      window.removeEventListener("heritia:users-updated", refresh);
      window.removeEventListener("heritia:resources-updated", refresh);
    };
  }, []);
  if (!activeMembership || !session) return null;
  const home = getWorkspaceHome(activeMembership.workspace);
  const isPlatform = activeMembership.workspace.type === "HERITIA";
  const allContributions = contributionService.list();
  const allExpeditions = expeditionService.list();
  const institutions = institutionService.list();
  const users = userService.list();
  const players = playerService.list(isPlatform ? undefined : activeMembership.workspace.id);
  const playerCount = playerService.state(
    isPlatform ? undefined : activeMembership.workspace.id,
  ).status === "ready" ? String(players.length) : "—";
  const communities = communityService.list(isPlatform ? undefined : activeMembership.workspace.id);
  const museumRecords = resourceService.list("museum");
  const parkRecords = resourceService.list("parks");
  const verificationRecords = resourceService.list("verification");
  const contributions = isPlatform
    ? allContributions
    : allContributions.filter(
        (item) => item.workspaceId === activeMembership.workspace.id,
      );
  const expeditions = isPlatform
    ? allExpeditions
    : allExpeditions.filter(
        (item) => item.provenance.workspaceId === activeMembership.workspace.id,
      );
  const pending = contributions.filter((item) =>
    ["SUBMITTED", "UNDER_REVIEW"].includes(item.status)
  );
  const published = contributions.filter((item) => item.status === "PUBLISHED");
  const workspaceUsers = isPlatform
    ? users
    : users.filter((item) => item.workspaceId === activeMembership.workspace.id);
  const communityMembers = communities.reduce((sum, item) => sum + item.memberCount, 0);
  const communityChallenges = communities.reduce((sum, item) => sum + item.challenges.length, 0);
  const contextStats = {
    HERITIA: [
      ["Contributions", String(contributions.length), FileText, "/admin/contributions"],
      ["En attente d’examen", String(pending.length), FileCheck2, "/admin/validation?status=SUBMITTED"],
      ["Institutions", String(institutions.length), Building2, "/admin/institutions"],
      ["Publications", String(published.length), Send, "/admin/contributions?status=PUBLISHED"],
    ],
    SCHOOL: [
      ["Équipe", String(workspaceUsers.length), Users, `${home}/team`],
      ["Joueurs", playerCount, GraduationCap, `${home}/players`],
      ["Expéditions", String(expeditions.length), FileText, `${home}/expeditions`],
      ["Contributions", String(contributions.length), FileCheck2, `${home}/contributions`],
    ],
    UNIVERSITY: [
      ["Chercheurs", String(workspaceUsers.length), Microscope, `${home}/team`],
      ["Joueurs", playerCount, Users, `${home}/players`],
      ["Contributions", String(contributions.length), FileCheck2, `${home}/contributions`],
      ["Expéditions", String(expeditions.length), FileText, `${home}/expeditions`],
    ],
    MUSEUM: [
      ["Collections", String(museumRecords.filter((item) => item.category === "Collection").length), Landmark, `${home}/collections`],
      ["Joueurs", playerCount, Users, `${home}/players`],
      ["Contributions", String(contributions.length), FileText, `${home}/contributions`],
      ["À examiner", String(pending.length), ShieldAlert, `${home}/content`],
    ],
    NATIONAL_PARK: [
      ["Espèces", String(parkRecords.filter((item) => item.category === "Espèce").length), Trees, `${home}/nature`],
      ["Joueurs", playerCount, Users, `${home}/players`],
      ["Expéditions", String(expeditions.length), FileText, `${home}/expeditions`],
      ["Contributions", String(contributions.length), FileCheck2, `${home}/contributions`],
    ],
    COMMUNITY: [
      ["Membres", String(communityMembers), Users, `${home}/members`],
      ["Joueurs", playerCount, GraduationCap, `${home}/players`],
      ["Défis", String(communityChallenges), ShieldAlert, `${home}/community`],
      ["Expéditions", String(expeditions.length), FileText, `${home}/expeditions`],
    ],
    EXPERT: [
      ["Contributions", String(contributions.length), FileText, `${home}/contributions`],
      ["Publications", String(published.length), FileCheck2, `${home}/contributions?status=PUBLISHED`],
      ["Sources", String(contributions.reduce((sum, item) => sum + item.sources.length, 0)), Microscope, `${home}/contributions`],
      ["Documents", String(verificationRecords.length), ShieldAlert, `${home}/documents`],
    ],
  } as const;
  const stats = contextStats[activeMembership.workspace.type];
  const statTones = ["primary", "neutral", "warning", "info"] as const;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={isPlatform ? "Administration centrale" : "Espace institutionnel"} title={`Bienvenue, ${session.user.name.split(" ")[0]}`} description={`Retrouvez les activités prioritaires de ${activeMembership.workspace.name}. Les indicateurs métier sont chargés depuis l’API persistante.`} actions={<Button asChild><Link to={isPlatform ? "/admin/contributions" : `${home}/contributions`}>Voir les contenus <ArrowRight /></Link></Button>} />
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Indicateurs clés">
        {stats.map(([label, value, icon, href], index) => (
          <StatCard
            key={label}
            label={label}
            value={value}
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
            {pending.slice(0, 3).map((item) => (
              <div key={item.id} className="flex flex-col gap-3 rounded-xl border p-3 transition-colors hover:border-primary/20 hover:bg-secondary/20 sm:flex-row sm:items-center">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-warning/10 text-warning"><Activity className="size-4" /></span>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{item.title}</p><p className="mt-1 text-xs text-muted-foreground">{item.workspaceName} · {item.contributorName}</p></div>
                <StatusBadge status={item.status.toLowerCase() as ContentStatus} />
              </div>
            ))}
            {!pending.length ? <EmptyState compact icon={FileCheck2} title="Aucun travail prioritaire" description="Les éléments soumis ou en cours d’examen apparaîtront ici." /> : null}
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
            {institutions[0] ? <EcosystemCard icon={Building2} eyebrow="Institution" title={institutions[0].name} description={institutions[0].description} stats={[`${institutions[0].members} membres`, `${institutions[0].contributions} contributions`]} href="/admin/institutions" /> : null}
            {expeditions[0] ? <EcosystemCard icon={Compass} eyebrow="Expédition" title={expeditions[0].title} description={expeditions[0].subtitle} stats={[`${expeditions[0].steps.length} étapes`, `${expeditions[0].reward.points} points`]} href={`/admin/expeditions/${expeditions[0].id}`} /> : null}
            {communities[0] ? <EcosystemCard icon={Users} eyebrow="Communauté active" title={communities[0].name} description={communities[0].description} stats={[`${communities[0].memberCount} membres`, `${communities[0].expeditionCount} expéditions`]} href="/admin/communities" /> : null}
          </div>
          {!institutions.length && !expeditions.length && !communities.length ? <EmptyState compact icon={Building2} title="Aucune activité dans l’écosystème" description="Les institutions, expéditions et communautés enregistrées apparaîtront ici." className="mt-4" /> : null}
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
