import {
  type ReactNode,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "@/features/authentication/use-auth";
import { activityService } from "@/services/activity/activity.service";
import {
  adminRealtimeUrl,
  configureApiActor,
} from "@/services/api/api-client";
import { contributionService } from "@/services/contributions/contribution.service";
import { communityService } from "@/services/communities/community.service";
import { expeditionService } from "@/services/expeditions/expedition.service";
import { governanceService } from "@/services/governance/governance.service";
import { institutionService } from "@/services/institutions/institution.service";
import { notificationService } from "@/services/notifications/notification.service";
import { isAccountActive } from "@/features/authentication/auth.service";
import { playerService } from "@/services/players/player.service";
import { resourceService } from "@/services/resources/resource.service";
import { settingsService } from "@/services/settings/settings.service";
import { userService } from "@/services/users/user.service";

const realtimeEvents = [
  "contribution.created",
  "contribution.updated",
  "contribution.status-changed",
  "contribution.restored",
  "expedition.created",
  "expedition.updated",
  "expedition.status-changed",
  "message.created",
  "notification.created",
  "assignment.created",
  "assignment.updated",
  "institution.status-changed",
  "community.created",
  "community.updated",
  "community.challenge-created",
  "player.updated",
  "user.updated",
  "settings.updated",
] as const;

const dashboardResourceDomains = {
  HERITIA: [],
  SCHOOL: [],
  UNIVERSITY: [],
  MUSEUM: ["museum"],
  NATIONAL_PARK: ["parks"],
  COMMUNITY: [],
  EXPERT: ["verification"],
} as const;

export function RemoteDataProvider({ children }: { children: ReactNode }) {
  const { session, activeMembership } = useAuth();
  const [realtimeEnabled, setRealtimeEnabled] = useState(false);

  const context = useMemo(() => {
    if (!session || !activeMembership || !isAccountActive(session.user.accountStatus)) return null;
    const workspaceIds = session.user.memberships.map(
      ({ workspace }) => workspace.id,
    );
    return {
      actor: {
        userId: session.user.id,
        name: session.user.name,
        role: activeMembership.roles.map(({ name }) => name).join(", ")
          || session.user.title,
        workspaceId: activeMembership.workspace.id,
        workspaceName: activeMembership.workspace.name,
        workspaceType: activeMembership.workspace.type,
        permissions: activeMembership.permissions,
      },
      userId: session.user.id,
      workspaceIds,
      scopeWorkspaceId: activeMembership.workspace.type === "HERITIA"
        ? undefined
        : activeMembership.workspace.id,
      canSuperviseAll: activeMembership.permissions.includes(
        "assignments.create",
      ),
      isProfessional: activeMembership.workspace.type === "EXPERT",
      canReadAllActivity: activeMembership.workspace.type === "HERITIA"
        && activeMembership.permissions.includes("audit.read"),
    };
  }, [activeMembership, session]);

  useEffect(() => {
    let cancelled = false;
    configureApiActor(context?.actor ?? null);
    if (!context) {
      return;
    }

    const hydrate = async () => {
      const results = await Promise.allSettled([
          contributionService.refresh(context.scopeWorkspaceId),
          expeditionService.refresh(context.scopeWorkspaceId),
          notificationService.refresh(context.userId, context.workspaceIds),
          activityService.refresh(
            context.canReadAllActivity ? undefined : context.workspaceIds,
          ),
          context.isProfessional ? governanceService.refreshMessages() : governanceService.refresh(
            context.userId,
            context.workspaceIds,
            context.canSuperviseAll,
          ),
          institutionService.refresh(),
          communityService.refresh(context.scopeWorkspaceId),
          playerService.refresh(context.scopeWorkspaceId),
          userService.refresh(context.scopeWorkspaceId),
          context.isProfessional ? userService.refreshProfessionalMessageRecipients() : userService.refreshMessageRecipients(),
          settingsService.refresh(context.userId, context.actor.workspaceId),
          ...dashboardResourceDomains[context.actor.workspaceType].map(
            (domain) => resourceService.refresh(domain),
          ),
        ]);
      if (!cancelled) {
        setRealtimeEnabled(
          results.some((result) => result.status === "fulfilled"),
        );
      }
    };

    void hydrate();
    return () => {
      cancelled = true;
    };
  }, [context]);

  useEffect(() => {
    if (!context || !realtimeEnabled) return;
    const source = new EventSource(adminRealtimeUrl());
    let refreshTimer: number | undefined;
    const refresh = () => {
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        void Promise.all([
          contributionService.refresh(context.scopeWorkspaceId),
          expeditionService.refresh(context.scopeWorkspaceId),
          notificationService.refresh(
            context.userId,
            context.workspaceIds,
            true,
          ),
          activityService.refresh(
            context.canReadAllActivity ? undefined : context.workspaceIds,
          ),
          context.isProfessional ? governanceService.refreshMessages() : governanceService.refresh(
            context.userId,
            context.workspaceIds,
            context.canSuperviseAll,
          ),
          institutionService.refresh(),
          communityService.refresh(context.scopeWorkspaceId),
          playerService.refresh(context.scopeWorkspaceId),
          userService.refresh(context.scopeWorkspaceId),
          context.isProfessional ? userService.refreshProfessionalMessageRecipients() : userService.refreshMessageRecipients(),
          settingsService.refresh(context.userId, context.actor.workspaceId),
          ...dashboardResourceDomains[context.actor.workspaceType].map(
            (domain) => resourceService.refresh(domain),
          ),
        ]).catch(() => {
          // EventSource se reconnecte seul ; l'état courant reste utilisable hors ligne.
        });
      }, 250);
    };
    for (const eventName of realtimeEvents) {
      source.addEventListener(eventName, refresh);
    }
    return () => {
      window.clearTimeout(refreshTimer);
      source.close();
    };
  }, [context, realtimeEnabled]);

  useEffect(() => {
    if (!context) return;
    const refreshMessagesAndNotifications = () => {
      void Promise.all([
        notificationService.refresh(
          context.userId,
          context.workspaceIds,
          true,
        ),
        context.isProfessional ? governanceService.refreshMessages() : governanceService.refresh(
          context.userId,
          context.workspaceIds,
          context.canSuperviseAll,
        ),
      ]).catch(() => {
        // Le prochain passage reprend automatiquement après une coupure réseau.
      });
    };
    const interval = window.setInterval(refreshMessagesAndNotifications, 15_000);
    return () => window.clearInterval(interval);
  }, [context]);

  return children;
}
