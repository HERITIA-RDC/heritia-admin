import {
  Activity,
  Bell,
  Compass,
  Flag,
  MessageSquare,
  Plus,
  Search,
  Target,
  Users,
} from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";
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
      audience: String(form.get("audience") ?? "All members"),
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
      action: "prepared a new challenge",
      resource: challenge.title,
      resourceId: challenge.id,
      workspaceId: target.id,
      workspaceName: target.name,
      category: "PLAYER",
      detail: challenge.description,
    });
    setChallengeOpen(false);
    notifySuccess("Challenge created", "It remains a draft until activation.");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={activeMembership.workspace.type === "HERITIA"
          ? "Global view"
          : "Community administration"}
        title="Communities"
        description="Members, activity, contributions, reports, challenges, and expeditions remain isolated by scope."
        actions={canCreateChallenge ? (
          <Button onClick={() => setChallengeOpen(true)}>
            <Plus />
            Create challenge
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
              placeholder="Search communities…"
              aria-label="Search communities"
            />
          </div>
        </CardContent>
      </Card>

      {filtered.length ? (
        <div className="grid gap-5 xl:grid-cols-2">
          {filtered.map((community) => (
            <Card key={community.id} className="overflow-hidden">
              <div className="h-1 bg-primary" />
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle>{community.name}</CardTitle>
                    <CardDescription className="mt-2 leading-6">
                      {community.description}
                    </CardDescription>
                  </div>
                  <Badge variant="success">Active</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <Metric icon={Users} label="Members" value={community.memberCount} />
                  <Metric icon={Activity} label="Active" value={community.activeMemberCount} />
                  <Metric icon={Flag} label="Reports" value={community.reportCount} />
                  <Metric icon={Compass} label="Expeditions" value={community.expeditionCount} />
                </div>
                <div>
                  <div className="flex justify-between text-xs">
                    <span>Weekly activity</span>
                    <span className="font-semibold">{community.weeklyActivity}%</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${community.weeklyActivity}%` }}
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelected(community)}
                  >
                    <Target />
                    View challenges
                  </Button>
                  <Button variant="ghost" size="sm">
                    <MessageSquare />
                    Message members
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Bell />
                    Notification
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Users}
          title="No communities"
          description="No community is visible in this scope."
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
                  Challenges are shown without private member data.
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
                        {challenge.status}
                      </Badge>
                    </div>
                    <p className="mt-3 text-xs text-muted-foreground">
                      Audience: {challenge.audience} · aggregate progress: {challenge.progress}%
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
            <DialogTitle>New community challenge</DialogTitle>
            <DialogDescription>
              The challenge remains within the community scope and can later be linked to an expedition.
            </DialogDescription>
          </DialogHeader>
          <form className="mt-5 space-y-4" onSubmit={createChallenge}>
            <Field label="Title" id="challenge-title">
              <Input id="challenge-title" name="title" required />
            </Field>
            <Field label="Description" id="challenge-description">
              <Textarea
                id="challenge-description"
                name="description"
                required
              />
            </Field>
            <Field label="Audience" id="challenge-audience">
              <Input
                id="challenge-audience"
                name="audience"
                defaultValue="All members"
                required
              />
            </Field>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setChallengeOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Create draft</Button>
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

