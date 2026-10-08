import {
  Activity,
  ArrowRight,
  Bell,
  Compass,
  MapPin,
  MessageSquare,
  Plus,
  Search,
  Target,
  Users,
} from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/features/authentication/use-auth";
import type { Community, CommunityChallenge } from "@/features/communities/types";
import { communityMocks } from "@/mocks/communities.mock";
import { activityService } from "@/services/activity/activity.service";
import { notificationService } from "@/services/notifications/notification.service";
import { storageService } from "@/services/storage/storage.service";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { notifySuccess } from "@/shared/components/feedback/notifications";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import { normalizeSearchText } from "@/shared/utils/normalize-search-text";

const STORAGE_KEY = "communities:v1";

export function CommunitiesPage() {
  const { session, activeMembership } = useAuth();
  const navigate = useNavigate();
  const [communities, setCommunities] = useState<readonly Community[]>(() =>
    storageService.read<readonly Community[]>(STORAGE_KEY) ?? communityMocks,
  );
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Community | null>(null);
  const [challengeOpen, setChallengeOpen] = useState(false);

  const scoped = useMemo(() => {
    if (!activeMembership) return [];
    return activeMembership.workspace.type === "HERITIA"
      ? communities
      : communities.filter((item) => item.id === activeMembership.workspace.id);
  }, [activeMembership, communities]);

  if (!session || !activeMembership) return null;
  const currentSession = session;
  const needle = normalizeSearchText(query);
  const filtered = scoped.filter((item) => normalizeSearchText(
    `${item.name} ${item.description}`,
  ).includes(needle));
  const canCreateChallenge = activeMembership.permissions.includes("challenges.create");

  function persist(items: readonly Community[]) {
    setCommunities(items);
    storageService.write(STORAGE_KEY, items);
  }

  function createChallenge(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const target = selected ?? scoped[0];
    if (!target) return;
    const form = new FormData(event.currentTarget);
    const challenge: CommunityChallenge = {
      id: `challenge-${crypto.randomUUID()}`,
      title: String(form.get("title") ?? ""),
      description: String(form.get("description") ?? ""),
      audience: String(form.get("audience") ?? "Tous les membres"),
      status: "DRAFT",
      progress: 0,
    };
    persist(communities.map((item) => item.id === target.id
      ? { ...item, challenges: [challenge, ...item.challenges] }
      : item));
    activityService.record({
      actorId: currentSession.user.id,
      actorName: currentSession.user.name,
      action: "COMMUNITY_CHALLENGE_CREATED",
      resourceType: "challenge",
      resourceId: challenge.id,
      resourceLabel: challenge.title,
      workspaceId: target.id,
      workspaceName: target.name,
      metadata: { audience: challenge.audience },
    });
    notificationService.push({
      targetUserId: "*",
      actor: currentSession.user.name,
      action: "a préparé un nouveau défi",
      resource: challenge.title,
      resourceId: challenge.id,
      workspaceId: target.id,
      workspaceName: target.name,
      category: "PLAYER",
      detail: challenge.description,
    });
    setChallengeOpen(false);
    notifySuccess("Défi créé", "Il reste en brouillon jusqu’à son activation.");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={activeMembership.workspace.type === "HERITIA"
          ? "Vue globale"
          : "Administration communautaire"}
        title="Communautés"
        description="Les membres, activités, contributions, signalements, défis et expéditions restent isolés selon leur périmètre."
        actions={canCreateChallenge ? (
          <Button onClick={() => setChallengeOpen(true)}>
            <Plus />
            Créer un défi
          </Button>
        ) : undefined}
      />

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
              placeholder="Rechercher une communauté…"
              aria-label="Rechercher une communauté"
            />
          </div>
        </CardContent>
      </Card>

      {filtered.length ? (
        <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {filtered.map((community) => (
            <Card key={community.id} className="overflow-hidden">
              <div className="h-1 bg-petrol" />
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-petrol"><MapPin className="size-3.5" />{community.territory ?? "Territoire non renseigné"} · {community.theme ?? "Patrimoine"}</p>
                    <CardTitle>{community.name}</CardTitle>
                    <CardDescription className="mt-2 leading-6">
                      {community.description}
                    </CardDescription>
                  </div>
                  <Badge variant={community.status === "INACTIVE" ? "outline" : "success"}>{community.status === "INACTIVE" ? "Inactive" : "Active"}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <Metric icon={Users} label="Membres" value={community.memberCount} />
                  <Metric icon={Activity} label="Actifs" value={community.activeMemberCount} />
                  <Metric icon={Target} label="Défis" value={community.challenges.length} />
                  <Metric icon={Compass} label="Expéditions" value={community.expeditionCount} />
                </div>
                <div>
                  <div className="flex justify-between text-xs">
                    <span>Engagement hebdomadaire</span>
                    <span className="font-semibold">{community.weeklyActivity}%</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${community.weeklyActivity}%` }}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3"><div className="flex -space-x-2" aria-label="Membres actifs récents">{(community.avatarInitials ?? []).slice(0, 4).map((initials) => <span key={initials} className="grid size-8 place-items-center rounded-full border-2 border-card bg-petrol-soft text-[10px] font-semibold text-petrol">{initials}</span>)}</div><p className="text-xs text-muted-foreground">{community.lastActivityAt ?? "Activité non renseignée"}</p></div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={() => navigate(community.id)}>
                    Voir la fiche
                    <ArrowRight />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelected(community)}
                  >
                    <Target />
                    Voir les défis
                  </Button>
                  <Button variant="ghost" size="sm">
                    <MessageSquare />
                    Écrire aux membres
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Bell />
                    Notifier
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Users}
          title="Aucune communauté"
          description="Aucune communauté n’est visible dans ce périmètre."
        />
      )}

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => !open && setSelected(null)}
      >
        <DialogContent className="max-w-3xl">
          {selected ? (
            <>
              <DialogHeader>
                <DialogTitle>{selected.name}</DialogTitle>
                <DialogDescription>
                  Les défis sont affichés sans données privées sur les membres.
                </DialogDescription>
              </DialogHeader>
              <div className="mt-5 space-y-3">
                {selected.challenges.map((challenge) => (
                  <div key={challenge.id} className="rounded-xl border p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">{challenge.title}</p>
                        <p className="mt-1 text-sm leading-6 text-muted-foreground">
                          {challenge.description}
                        </p>
                      </div>
                      <Badge variant={challenge.status === "ACTIVE" ? "success" : "outline"}>
                        {challenge.status === "ACTIVE" ? "Actif" : challenge.status === "COMPLETED" ? "Terminé" : "Brouillon"}
                      </Badge>
                    </div>
                    <p className="mt-3 text-xs text-muted-foreground">
                      Public : {challenge.audience} · progression collective : {challenge.progress}%
                    </p>
                  </div>
                ))}
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={challengeOpen} onOpenChange={setChallengeOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nouveau défi communautaire</DialogTitle>
            <DialogDescription>
              Le défi reste dans le périmètre de la communauté et pourra ensuite être relié à une expédition.
            </DialogDescription>
          </DialogHeader>
          <form className="mt-5 space-y-4" onSubmit={createChallenge}>
            <Field label="Titre" id="challenge-title">
              <Input id="challenge-title" name="title" required />
            </Field>
            <Field label="Description" id="challenge-description">
              <Textarea
                id="challenge-description"
                name="description"
                required
              />
            </Field>
            <Field label="Public" id="challenge-audience">
              <Input
                id="challenge-audience"
                name="audience"
                defaultValue="Tous les membres"
                required
              />
            </Field>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setChallengeOpen(false)}
              >
                Annuler
              </Button>
              <Button type="submit">Créer le brouillon</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Users;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-xl bg-muted/50 p-3">
      <Icon className="size-4 text-primary" />
      <p className="mt-2 text-lg font-semibold">{value}</p>
      <p className="mt-1 text-[10px] text-muted-foreground uppercase">{label}</p>
    </div>
  );
}

function Field({
  label,
  id,
  children,
}: {
  label: string;
  id: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

