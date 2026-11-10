import { Activity, Search, ShieldCheck, Trophy, UserRound, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getWorkspaceHome } from "@/app/router/workspace-routing";
import { useAuth } from "@/features/authentication/use-auth";
import { playerService } from "@/services/players/player.service";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { normalizeSearchText } from "@/shared/utils/normalize-search-text";

export function PlayersIndexPage() {
  const { activeMembership } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [, setVersion] = useState(0);
  const membership = activeMembership;
  useEffect(() => {
    const refresh = () => setVersion((value) => value + 1);
    window.addEventListener("heritia:players-updated", refresh);
    return () => window.removeEventListener("heritia:players-updated", refresh);
  }, []);
  const all = playerService.list();
  const scoped = membership?.workspace.type === "HERITIA"
    ? all
    : all.filter((player) => player.workspaceId === membership?.workspace.id);
  const needle = normalizeSearchText(query);
  const players = scoped.filter((player) => !needle || normalizeSearchText(`${player.name} ${player.role} ${player.institution} ${player.groups.join(" ")}`).includes(needle));
  if (!membership) return null;
  const basePath = getWorkspaceHome(membership.workspace);
  const averageQuiz = players.length ? Math.round(players.reduce((sum, player) => sum + player.quizAverage, 0) / players.length) : 0;
  return <div className="space-y-6">
    <PageHeader eyebrow="Apprentissage et progression" title="Joueurs" description="Suivez l’activité d’apprentissage, les passeports culturels, les badges, les expéditions et les signaux de progression explicables." />
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Joueurs" value={players.length} icon={Users} /><Metric label="Moyenne aux quiz" value={`${averageQuiz}%`} icon={Activity} /><Metric label="Expéditions terminées" value={players.reduce((sum, player) => sum + player.expeditionsCompleted, 0)} icon={Trophy} /><Metric label="Tampons de passeport" value={players.reduce((sum, player) => sum + player.culturalPassport.stamps, 0)} icon={ShieldCheck} /></section>
    <div className="relative"><Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher par joueur, institution, rôle ou groupe" aria-label="Rechercher un joueur" /></div>
    {players.length ? <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">{players.map((player) => <Card key={player.id} className="transition-colors hover:border-primary/30"><CardContent className="space-y-4 p-5"><div className="flex items-start gap-3"><div className="grid size-11 shrink-0 place-items-center rounded-full bg-petrol-soft text-petrol"><UserRound className="size-5" /></div><div className="min-w-0 flex-1"><h2 className="truncate font-semibold">{player.name}</h2><p className="mt-1 truncate text-sm text-muted-foreground">{player.role} · {player.institution}</p></div><Badge variant="neutral">Niveau {player.level}</Badge></div><div><div className="flex justify-between text-xs"><span className="font-medium">{player.levelName}</span><span className="text-muted-foreground">{player.levelProgress}%</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${player.levelProgress}%` }} /></div></div><div className="grid grid-cols-3 gap-2 text-center"><Mini label="Quiz" value={`${player.quizAverage}%`} /><Mini label="Expéditions" value={player.expeditionsCompleted} /><Mini label="Badges" value={player.badges.length} /></div><Button className="w-full" variant="outline" onClick={() => navigate(`${basePath}/players/${player.id}`)}>Ouvrir le centre de progression</Button></CardContent></Card>)}</div> : <EmptyState icon={Users} title="Aucun joueur" description="Aucun joueur ne correspond à cet espace et à cette recherche." />}
  </div>;
}

function Metric({ label, value, icon: Icon }: { label: string; value: string | number; icon: typeof Users }) { return <div className="rounded-xl border bg-card p-4"><div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">{label}</p><Icon className="size-4 text-primary" /></div><p className="mt-2 text-2xl font-semibold">{value}</p></div>; }
function Mini({ label, value }: { label: string; value: string | number }) { return <div className="rounded-lg border bg-muted/20 p-3"><p className="font-semibold">{value}</p><p className="mt-1 text-[11px] text-muted-foreground">{label}</p></div>; }

