import {
  Award,
  BookOpen,
  Compass,
  Flame,
  Search,
  Landmark,
  Target,
  Trophy,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/features/authentication/use-auth";
import type { Player } from "@/features/players/types";
import {
  estimatePlayerProgression,
  playerService,
} from "@/services/players/player.service";
import { AvatarDisplay } from "@/shared/components/data-display/avatar-display";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { ErrorState } from "@/shared/components/feedback/error-state";
import { ListSkeleton } from "@/shared/components/feedback/skeleton";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { normalizeSearchText } from "@/shared/utils/normalize-search-text";

export function PlayersPage() {
  const { session, activeMembership } = useAuth();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Player | null>(null);
  const [, setVersion] = useState(0);

  useEffect(() => {
    const refresh = () => setVersion((value) => value + 1);
    window.addEventListener("heritia:players-updated", refresh);
    return () => window.removeEventListener("heritia:players-updated", refresh);
  }, []);

  const workspaceId = activeMembership?.workspace.type === "HERITIA"
    ? undefined
    : activeMembership?.workspace.id;
  const players = activeMembership
    ? playerService.list(workspaceId)
    : [];
  const dataState = playerService.state(workspaceId);

  if (!session || !activeMembership) return null;
  const needle = normalizeSearchText(query);
  const filtered = players.filter((item) => normalizeSearchText(
    `${item.name} ${item.role} ${item.institution} ${item.groups.join(" ")}`,
  ).includes(needle));
  const averageQuiz = players.length
    ? Math.round(players.reduce((sum, item) => sum + item.quizAverage, 0) / players.length)
    : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Progression culturelle autorisée"
        title="Joueurs"
        description="Consultez la progression des membres de votre scope sans classement public ni exposition de données privées."
      />

      {dataState.status === "ready" ? <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Joueurs visibles" value={String(players.length)} icon={Users} />
        <Metric label="Quiz moyen" value={`${averageQuiz}%`} icon={Target} />
        <Metric
          label="Expéditions terminées"
          value={String(players.reduce((sum, item) => sum + item.expeditionsCompleted, 0))}
          icon={Compass}
        />
        <Metric
          label="Badges obtenus"
          value={String(players.reduce((sum, item) => sum + item.badges.length, 0))}
          icon={Award}
        />
      </section> : null}

      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search
              className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              className="pl-9"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher un joueur, un groupe ou une institution…"
              aria-label="Rechercher un joueur"
            />
          </div>
        </CardContent>
      </Card>

      {dataState.status === "loading" ? (
        <ListSkeleton rows={3} />
      ) : dataState.status === "error" ? (
        <ErrorState
          title="Impossible de charger les joueurs"
          description={dataState.error}
          onRetry={() => { void playerService.refresh(workspaceId).catch(() => undefined); }}
        />
      ) : filtered.length ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {filtered.map((player) => (
            <PlayerCard
              key={player.id}
              player={player}
              onOpen={() => setSelected(player)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Users}
          title="Aucun joueur"
          description={query
            ? "Aucun joueur ne correspond à cette recherche."
            : "Aucun joueur n’est actuellement rattaché à cet espace."}
        />
      )}

      <PlayerDialog
        player={selected && players.some((player) => player.id === selected.id)
          ? selected
          : null}
        groupAverage={averageQuiz}
        onOpenChange={(open) => !open && setSelected(null)}
      />
    </div>
  );
}

function PlayerCard({
  player,
  onOpen,
}: {
  player: Player;
  onOpen: () => void;
}) {
  const estimate = estimatePlayerProgression(player);
  return (
    <Card className="overflow-hidden">
      <div className="h-1 bg-primary" />
      <CardContent className="space-y-5 p-5">
        <div className="flex items-start justify-between gap-3">
          <AvatarDisplay name={player.name} subtitle={player.role} />
          <Badge variant="primary">Niveau {player.level}</Badge>
        </div>
        <div>
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium">{player.levelName}</span>
            <span className="text-muted-foreground">{player.levelProgress}%</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${player.levelProgress}%` }}
            />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <MiniStat label="Score" value={player.totalScore.toLocaleString("fr")} />
          <MiniStat label="Quiz" value={`${player.quizAverage}%`} />
          <MiniStat label="Série" value={`${player.streak} j`} />
        </div>
        <div className="rounded-xl border bg-muted/30 p-3">
          <p className="text-xs font-semibold text-primary">
            Progression estimée : {estimate.percentage}%
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Niveau suivant dans environ {estimate.activitiesToNextLevel} activité{estimate.activitiesToNextLevel === 1 ? "" : "s"}.
          </p>
        </div>
        <Button variant="outline" className="w-full" onClick={onOpen}>
          Voir les analytics du joueur
        </Button>
      </CardContent>
    </Card>
  );
}

function PlayerDialog({
  player,
  groupAverage,
  onOpenChange,
}: {
  player: Player | null;
  groupAverage: number;
  onOpenChange: (open: boolean) => void;
}) {
  if (!player) {
    return <Dialog open={false} onOpenChange={onOpenChange}><DialogContent /></Dialog>;
  }
  const estimate = estimatePlayerProgression(player);
  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[94vh] max-w-6xl overflow-x-hidden overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{player.name}</DialogTitle>
          <DialogDescription>
            Profil de progression autorisé · {player.institution} · {player.groups.join(", ")}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-5 grid gap-5">
          <Card className="overflow-hidden border-primary/20 bg-secondary/20">
            <CardContent className="grid gap-5 p-5 lg:grid-cols-[1.2fr_2fr] lg:items-center">
              <div>
                <Badge variant="primary">Niveau {player.level}</Badge>
                <h2 className="mt-3 text-xl font-semibold">{player.levelName}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Passeport : {player.culturalPassport.stamps} tampons · {player.culturalPassport.regionsExplored} régions
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <IconStat icon={Trophy} label="Score" value={player.totalScore.toLocaleString("fr")} />
                <IconStat icon={Target} label="Quiz" value={`${player.quizAverage}%`} />
                <IconStat icon={Compass} label="Expéditions" value={String(player.expeditionsCompleted)} />
                <IconStat icon={Flame} label="Série" value={`${player.streak} jours`} />
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-5 xl:grid-cols-[1.4fr_0.6fr]">
            <Card>
              <CardHeader>
                <CardTitle>Progression sur six mois</CardTitle>
                <CardDescription>
                  Résumé accessible : la performance passe de {player.activity[0]?.score ?? 0}% à {player.activity.at(-1)?.score ?? 0}%.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid h-52 grid-cols-6 items-end gap-3" role="img" aria-label={`Progression mensuelle de ${player.name}`}>
                  {player.activity.map((point) => (
                    <div key={point.label} className="flex h-full flex-col justify-end gap-2">
                      <span className="text-center text-xs font-semibold">{point.score}%</span>
                      <div
                        className="min-h-2 rounded-t-lg bg-primary/80"
                        style={{ height: `${point.score}%` }}
                      />
                      <span className="text-center text-[10px] text-muted-foreground">
                        {point.label}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Comparaison non sensible</CardTitle>
                <CardDescription>
                  Moyenne agrégée du groupe, sans données individuelles.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <CompareBar label={player.name} value={player.quizAverage} />
                <CompareBar label="Moyenne du groupe" value={groupAverage} />
                <p className="text-xs leading-5 text-muted-foreground">
                  Aucun classement public détaillé n’est produit.
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Badges et accomplissements</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {player.achievements.map((item) => (
                  <div key={item.id} className="rounded-xl border p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">{item.title}</p>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                          {item.description}
                        </p>
                      </div>
                      <Badge variant={item.progress === 100 ? "success" : "outline"}>
                        {item.progress}%
                      </Badge>
                    </div>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full bg-primary"
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Estimation locale</CardTitle>
                <CardDescription>
                  Simulation explicable, sans modèle IA.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid place-items-center rounded-2xl border bg-muted/30 p-8">
                  <span className="grid size-28 place-items-center rounded-full border-8 border-primary/20 text-3xl font-bold text-primary">
                    {estimate.percentage}%
                  </span>
                </div>
                <p className="text-sm leading-6">{estimate.explanation}</p>
                <p className="rounded-xl bg-secondary p-3 text-sm text-secondary-foreground">
                  Projection : niveau suivant dans environ {estimate.activitiesToNextLevel} activité{estimate.activitiesToNextLevel === 1 ? "" : "s"}.
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Impact culturel</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <IconStat icon={BookOpen} label="Quiz tentés" value={String(player.quizAttempts)} />
              <IconStat icon={Award} label="Badges" value={String(player.badges.length)} />
              <IconStat icon={Landmark} label="Musée" value={String(player.museumActivities)} />
              <IconStat icon={Users} label="Communauté" value={String(player.communityActivities)} />
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Metric({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: typeof Users;
}) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between p-5">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 text-2xl font-semibold">{value}</p>
        </div>
        <span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary">
          <Icon className="size-5" />
        </span>
      </CardContent>
    </Card>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-muted/60 p-3">
      <p className="text-lg font-semibold">{value}</p>
      <p className="mt-1 text-[10px] text-muted-foreground uppercase">{label}</p>
    </div>
  );
}

function IconStat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Trophy;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <Icon className="size-5 text-primary" />
      <p className="mt-3 text-lg font-semibold">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function CompareBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex justify-between gap-3 text-xs">
        <span>{label}</span>
        <span className="font-semibold">{value}%</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}
