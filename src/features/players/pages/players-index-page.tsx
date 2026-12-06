import { Activity, Search, ShieldCheck, Trophy, UserRound, Users } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getWorkspaceHome } from "@/app/router/workspace-routing";
import { useAuth } from "@/features/authentication/use-auth";
import type { Player } from "@/features/players/types";
import {
  isPassportNumber,
  normalizePassportNumber,
  passportIdentity,
  playerService,
} from "@/services/players/player.service";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { ErrorState } from "@/shared/components/feedback/error-state";
import { ListSkeleton } from "@/shared/components/feedback/skeleton";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { formatDate } from "@/shared/utils/date";
import { normalizeSearchText } from "@/shared/utils/normalize-search-text";

type PassportLookup =
  | { status: "idle" }
  | { status: "loading"; number: string; scope: string }
  | { status: "ready"; number: string; scope: string; player: Player | null }
  | { status: "error"; number: string; scope: string; message: string };

export function PlayersIndexPage() {
  const { activeMembership } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [lookup, setLookup] = useState<PassportLookup>({ status: "idle" });
  const lookupSequence = useRef(0);
  const [, setVersion] = useState(0);
  const membership = activeMembership;
  useEffect(() => {
    const refresh = () => setVersion((value) => value + 1);
    window.addEventListener("heritia:players-updated", refresh);
    return () => window.removeEventListener("heritia:players-updated", refresh);
  }, []);
  const workspaceId = membership?.workspace.type === "HERITIA"
    ? undefined
    : membership?.workspace.id;
  const scope = workspaceId ?? "*";
  const scoped = playerService.list(workspaceId);
  const dataState = playerService.state(workspaceId);
  const passportQuery = isPassportNumber(query);
  const needle = normalizeSearchText(query);
  const players = passportQuery ? [] : scoped.filter((player) => !needle || normalizeSearchText(`${player.name} ${player.role} ${player.institution} ${player.groups.join(" ")}`).includes(needle));
  const currentLookup = lookup.status !== "idle"
    && lookup.scope === scope
    && lookup.number === normalizePassportNumber(query)
    ? lookup
    : { status: "idle" as const };
  if (!membership) return null;
  const basePath = getWorkspaceHome(membership.workspace);
  const averageQuiz = scoped.length ? Math.round(scoped.reduce((sum, player) => sum + player.quizAverage, 0) / scoped.length) : 0;

  function changeQuery(value: string) {
    lookupSequence.current += 1;
    setQuery(value);
    setLookup({ status: "idle" });
  }

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!passportQuery) return;
    const number = normalizePassportNumber(query);
    const sequence = ++lookupSequence.current;
    setLookup({ status: "loading", number, scope });
    try {
      const matches = await playerService.searchByPassportNumber(number, workspaceId);
      if (sequence === lookupSequence.current) {
        setLookup({ status: "ready", number, scope, player: matches[0] ?? null });
      }
    } catch (error) {
      if (sequence === lookupSequence.current) {
        setLookup({
          status: "error",
          number,
          scope,
          message: error instanceof Error
            ? error.message
            : "La recherche du passeport est indisponible.",
        });
      }
    }
  }
  return <div className="space-y-6">
    <PageHeader eyebrow="Apprentissage et progression" title="Joueurs" description="Retrouvez les joueurs autorisés et leurs passeports culturels. Le numéro officiel permet une recherche exacte." />
    {dataState.status === "ready" ? (
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Joueurs" value={scoped.length} icon={Users} />
        <Metric label="Moyenne aux quiz" value={`${averageQuiz}%`} icon={Activity} />
        <Metric label="Expéditions terminées" value={scoped.reduce((sum, player) => sum + player.expeditionsCompleted, 0)} icon={Trophy} />
        <Metric label="Tampons de passeport" value={scoped.reduce((sum, player) => sum + player.culturalPassport.stamps, 0)} icon={ShieldCheck} />
      </section>
    ) : null}
    <form onSubmit={(event) => void search(event)} className="flex gap-2">
      <div className="relative min-w-0 flex-1">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          className="pl-9"
          value={query}
          onChange={(event) => changeQuery(event.target.value)}
          placeholder="Nom, institution ou numéro de passeport (HA0001-H)"
          aria-label="Rechercher un joueur ou un numéro de passeport"
        />
      </div>
      <Button type="submit" variant="outline" disabled={!passportQuery}>Rechercher</Button>
    </form>
    {passportQuery ? (
      currentLookup.status === "loading" ? (
        <p role="status" className="rounded-xl border bg-card p-5 text-sm">
          Recherche du passeport {currentLookup.number}…
        </p>
      ) : currentLookup.status === "error" ? (
        <ErrorState title="Recherche du passeport indisponible" description={currentLookup.message} />
      ) : currentLookup.status === "ready" && currentLookup.player ? (
        <PassportResult player={currentLookup.player} />
      ) : currentLookup.status === "ready" ? (
        <EmptyState
          icon={ShieldCheck}
          title="Aucun passeport trouvé"
          description="Aucun passeport correspondant n'est accessible avec vos permissions."
        />
      ) : (
        <p className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">
          Lancez la recherche pour consulter ce numéro de passeport.
        </p>
      )
    ) : dataState.status === "loading" ? (
      <ListSkeleton rows={3} />
    ) : dataState.status === "error" ? (
      <ErrorState
        title="Impossible de charger les joueurs"
        description={dataState.error}
        onRetry={() => { void playerService.refresh(workspaceId).catch(() => undefined); }}
      />
    ) : players.length ? (
      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {players.map((player) => (
          <Card key={player.id} className="transition-colors hover:border-primary/30">
            <CardContent className="space-y-4 p-5">
              <div className="flex items-start gap-3">
                <div className="grid size-11 shrink-0 place-items-center rounded-full bg-petrol-soft text-petrol">
                  <UserRound className="size-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-semibold">{player.name}</h2>
                  <p className="mt-1 truncate text-sm text-muted-foreground">{player.role} · {player.institution || "Sans institution"}</p>
                </div>
                <Badge variant="neutral">Niveau {player.level}</Badge>
              </div>
              {passportIdentity(player).number ? (
                <p className="text-sm">Passeport : <span className="font-semibold tabular-nums">{passportIdentity(player).number}</span></p>
              ) : null}
              <div>
                <div className="flex justify-between text-xs">
                  <span className="font-medium">{player.levelName}</span>
                  <span className="text-muted-foreground">{player.levelProgress}%</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${player.levelProgress}%` }} />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <Mini label="Quiz" value={`${player.quizAverage}%`} />
                <Mini label="Expéditions" value={player.expeditionsCompleted} />
                <Mini label="Badges" value={player.badges.length} />
              </div>
              <Button className="w-full" variant="outline" onClick={() => navigate(`${basePath}/players/${player.id}`)}>
                Ouvrir le centre de progression
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    ) : (
      <EmptyState icon={Users} title="Aucun joueur" description="Aucun joueur ne correspond à cet espace et à cette recherche." />
    )}
  </div>;
}

function PassportResult({ player }: { player: Player }) {
  const { number, issuedAt } = passportIdentity(player);
  return (
    <Card>
      <CardContent className="space-y-4 p-5">
        <div>
          <p className="text-xs font-semibold text-primary">Passeport culturel HERITIA</p>
          <h2 className="mt-2 text-xl font-semibold">{player.name}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {player.role} · {player.institution || "Sans institution"}
          </p>
        </div>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Numéro officiel</dt>
            <dd className="mt-1 font-semibold tabular-nums">{number}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Délivré le</dt>
            <dd className="mt-1 font-medium">
              {issuedAt ? formatDate(issuedAt) : "Date indisponible"}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Statut joueur</dt>
            <dd className="mt-1 font-medium">
              {player.playerMode === "PLAYER" ? "Joueur actif" : "Statut indisponible"}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Affiliation</dt>
            <dd className="mt-1 font-medium">
              {player.institution || "Aucune institution"}
              {player.affiliationStatus
                ? ` · ${affiliationLabel(player.affiliationStatus)}`
                : null}
            </dd>
          </div>
        </dl>
        <div className="grid gap-3 border-t pt-4 text-sm sm:grid-cols-3">
          <div>
            <p className="text-muted-foreground">Niveau</p>
            <p className="mt-1 font-semibold">{player.level}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Expéditions terminées</p>
            <p className="mt-1 font-semibold">{player.expeditionsCompleted}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Quiz réalisés</p>
            <p className="mt-1 font-semibold">{player.quizAttempts}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function affiliationLabel(status: string): string {
  const labels: Record<string, string> = {
    NONE: "Sans affiliation",
    DECLARED: "Déclarée",
    VERIFIED: "Vérifiée",
    REJECTED: "Rejetée",
    REVOKED: "Révoquée",
  };
  return labels[status] ?? status;
}

function Metric({ label, value, icon: Icon }: { label: string; value: string | number; icon: typeof Users }) { return <div className="rounded-xl border bg-card p-4"><div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">{label}</p><Icon className="size-4 text-primary" /></div><p className="mt-2 text-2xl font-semibold">{value}</p></div>; }
function Mini({ label, value }: { label: string; value: string | number }) { return <div className="rounded-lg border bg-muted/20 p-3"><p className="font-semibold">{value}</p><p className="mt-1 text-[11px] text-muted-foreground">{label}</p></div>; }

