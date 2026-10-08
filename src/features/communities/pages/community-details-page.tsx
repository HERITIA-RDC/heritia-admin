import { Activity, ArrowLeft, Compass, FileText, MapPin, Target, Users } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import type { Community } from "@/features/communities/types";
import { communityMocks } from "@/mocks/communities.mock";
import { storageService } from "@/services/storage/storage.service";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";

const STORAGE_KEY = "communities:v1";

export function CommunityDetailsPage() {
  const { communityId } = useParams();
  const navigate = useNavigate();
  const communities = storageService.read<readonly Community[]>(STORAGE_KEY) ?? communityMocks;
  const community = communities.find((item) => item.id === communityId);

  if (!community) {
    return <EmptyState icon={Users} title="Communauté introuvable" description="Cette communauté n’existe pas ou n’est plus disponible dans cet espace." action={<Button onClick={() => navigate(-1)}>Revenir à la liste</Button>} />;
  }

  const engagement = Math.round((community.activeMemberCount / Math.max(community.memberCount, 1)) * 100);

  return (
    <div className="space-y-6">
      <div className="border-b pb-5">
        <Link to=".." relative="path" className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" />Communautés</Link>
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div className="flex min-w-0 items-start gap-4"><span className="grid size-14 shrink-0 place-items-center rounded-2xl border border-info/15 bg-petrol-soft text-petrol"><Users className="size-6" /></span><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><Badge variant={community.status === "INACTIVE" ? "outline" : "success"}>{community.status === "INACTIVE" ? "Inactive" : "Active"}</Badge><Badge variant="outline">{community.theme}</Badge></div><h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">{community.name}</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{community.description}</p><p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="size-4 text-primary" />{community.territory}</p></div></div>
          <Button><FileText />Voir les contributions</Button>
        </div>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Activité de la communauté"><Metric icon={Users} label="Membres" value={community.memberCount} /><Metric icon={Activity} label="Membres actifs" value={community.activeMemberCount} /><Metric icon={Target} label="Défis" value={community.challenges.length} /><Metric icon={Compass} label="Expéditions" value={community.expeditionCount} /></section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <main className="space-y-5">
          <section className="rounded-2xl border bg-card p-5"><div className="flex items-center justify-between gap-3"><div><h2 className="text-lg font-semibold">Défis communautaires</h2><p className="mt-1 text-sm text-muted-foreground">Progression agrégée, sans exposition de données privées.</p></div><Badge variant="info">{community.challenges.length} défi{community.challenges.length > 1 ? "s" : ""}</Badge></div><div className="mt-5 space-y-3">{community.challenges.length ? community.challenges.map((challenge) => <article key={challenge.id} className="rounded-xl border p-4"><div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><h3 className="font-semibold">{challenge.title}</h3><p className="mt-1 text-sm leading-6 text-muted-foreground">{challenge.description}</p></div><Badge variant={challenge.status === "ACTIVE" ? "success" : challenge.status === "COMPLETED" ? "primary" : "outline"}>{challenge.status === "ACTIVE" ? "Actif" : challenge.status === "COMPLETED" ? "Terminé" : "Brouillon"}</Badge></div><div className="mt-4"><div className="flex justify-between text-xs"><span>{challenge.audience}</span><span className="font-semibold">{challenge.progress}%</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${challenge.progress}%` }} /></div></div></article>) : <p className="rounded-xl bg-muted/50 p-4 text-sm text-muted-foreground">Aucun défi n’est encore associé à cette communauté.</p>}</div></section>
          <section className="rounded-2xl border bg-card p-5"><h2 className="text-lg font-semibold">Activité récente</h2><div className="mt-4 flex items-center justify-between gap-4 rounded-xl bg-muted/55 p-4"><div><p className="text-sm font-medium">Dernière interaction collective</p><p className="mt-1 text-xs text-muted-foreground">{community.lastActivityAt}</p></div><Activity className="size-5 text-petrol" /></div></section>
        </main>
        <aside className="space-y-4"><section className="rounded-2xl border border-info/20 bg-petrol-soft p-5"><p className="text-xs font-semibold tracking-[0.1em] text-petrol uppercase">Engagement collectif</p><p className="mt-3 text-3xl font-semibold">{engagement}%</p><div className="mt-3 h-2 overflow-hidden rounded-full bg-card"><div className="h-full rounded-full bg-petrol" style={{ width: `${engagement}%` }} /></div><p className="mt-3 text-sm leading-6 text-muted-foreground">Part des membres actifs dans la communauté.</p></section><section className="rounded-2xl border bg-card p-5"><h2 className="font-semibold">Membres récents</h2><div className="mt-4 flex -space-x-2">{community.avatarInitials.map((initials) => <span key={initials} className="grid size-10 place-items-center rounded-full border-2 border-card bg-petrol-soft text-xs font-semibold text-petrol">{initials}</span>)}</div><dl className="mt-5 space-y-3 text-sm"><Row label="Contributions" value={community.contributionCount} /><Row label="Signalements" value={community.reportCount} /><Row label="Activité hebdomadaire" value={`${community.weeklyActivity}%`} /></dl></section></aside>
      </div>
    </div>
  );
}

function Metric({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: number }) {
  return <div className="rounded-xl border bg-card p-4"><div className="flex items-center justify-between gap-3"><p className="text-sm text-muted-foreground">{label}</p><Icon className="size-4 text-petrol" /></div><p className="mt-2 text-2xl font-semibold">{value}</p></div>;
}

function Row({ label, value }: { label: string; value: string | number }) {
  return <div className="flex items-center justify-between gap-3"><dt className="text-muted-foreground">{label}</dt><dd className="font-semibold">{value}</dd></div>;
}
