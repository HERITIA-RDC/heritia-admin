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
  ApiError,
  configureApiActor,
} from "@/services/api/api-client";
import { contributionService } from "@/services/contributions/contribution.service";
import { expeditionService } from "@/services/expeditions/expedition.service";
import { governanceService } from "@/services/governance/governance.service";
import { institutionService } from "@/services/institutions/institution.service";
import { notificationService } from "@/services/notifications/notification.service";
import { ErrorState } from "@/shared/components/feedback/error-state";
import { Loader } from "@/shared/components/feedback/loader";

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
] as const;

export function RemoteDataProvider({ children }: { children: ReactNode }) {
  const { session, activeMembership } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const context = useMemo(() => {
    if (!session || !activeMembership) return null;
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
      setLoading(true);
      setError(null);
      try {
        await Promise.all([
          contributionService.refresh(context.scopeWorkspaceId),
          expeditionService.refresh(context.scopeWorkspaceId),
          notificationService.refresh(context.userId, context.workspaceIds),
          activityService.refresh(
            context.canReadAllActivity ? undefined : context.workspaceIds,
          ),
          governanceService.refresh(
            context.userId,
            context.workspaceIds,
            context.canSuperviseAll,
          ),
          institutionService.refresh(),
        ]);
      } catch (caught) {
        if (!cancelled) {
          const message = caught instanceof ApiError
            ? `${caught.message}${caught.requestId ? ` Référence : ${caught.requestId}.` : ""}`
            : "Une erreur inattendue empêche le chargement des données.";
          setError(message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void hydrate();
    return () => {
      cancelled = true;
    };
  }, [context, retryToken]);

  useEffect(() => {
    if (!context || loading || error) return;
    const source = new EventSource(adminRealtimeUrl());
    let refreshTimer: number | undefined;
    const refresh = () => {
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        void Promise.all([
          contributionService.refresh(context.scopeWorkspaceId),
          expeditionService.refresh(context.scopeWorkspaceId),
          notificationService.refresh(context.userId, context.workspaceIds),
          activityService.refresh(
            context.canReadAllActivity ? undefined : context.workspaceIds,
          ),
          governanceService.refresh(
            context.userId,
            context.workspaceIds,
            context.canSuperviseAll,
          ),
          institutionService.refresh(),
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
  }, [context, error, loading]);

  if (context && loading) {
    return <Loader variant="page" label="Chargement des données persistées" />;
  }
  if (context && error) {
    return (
      <main className="mx-auto w-full max-w-3xl p-6">
        <ErrorState
          description={error}
          onRetry={() => setRetryToken((value) => value + 1)}
        />
      </main>
    );
  }
  return children;
}
