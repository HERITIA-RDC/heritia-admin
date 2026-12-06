import { apiRequest, requireApiActor } from "@/services/api/api-client";
import { emitDataEvent } from "@/services/api/cache";
import { emailNotificationService } from "@/services/notifications/email-notification.service";
import { notificationSoundService } from "@/services/notifications/notification-sound.service";

export interface WorkspaceSettings {
  profileImageUrl: string;
  publicEmail: string;
  phone: string;
  website: string;
  bio: string;
  address: string;
  registrationNumber: string;
  postalBox: string;
  foundedYear: string;
  externalLinks: string;
  imageReferences: string;
  notificationEmail: boolean;
  notificationEmailFrequency: "IMMEDIATE" | "DAILY" | "WEEKLY";
  notificationWorkflow: boolean;
  notificationSecurity: boolean;
  notificationSound: boolean;
  actionSound: boolean;
  language: "fr" | "en";
  timezone: string;
  density: string;
}

export const DEFAULT_WORKSPACE_SETTINGS: WorkspaceSettings = {
  profileImageUrl: "",
  publicEmail: "",
  phone: "",
  website: "",
  bio: "",
  address: "",
  registrationNumber: "",
  postalBox: "",
  foundedYear: "",
  externalLinks: "",
  imageReferences: "",
  notificationEmail: false,
  notificationEmailFrequency: "DAILY",
  notificationWorkflow: true,
  notificationSecurity: true,
  notificationSound: true,
  actionSound: true,
  language: "fr",
  timezone: "Africa/Nairobi",
  density: "comfortable",
};

const EVENT_NAME = "heritia:settings-updated";
const cache = new Map<string, WorkspaceSettings>();

function key(userId: string, workspaceId: string): string {
  return `${userId}:${workspaceId}`;
}

function normalizeSettings(
  settings: Partial<WorkspaceSettings>,
): WorkspaceSettings {
  const frequency = settings.notificationEmailFrequency;
  return {
    ...DEFAULT_WORKSPACE_SETTINGS,
    ...settings,
    notificationEmail: settings.notificationEmail === true,
    notificationEmailFrequency: frequency === "IMMEDIATE"
      || frequency === "WEEKLY"
      ? frequency
      : "DAILY",
    notificationWorkflow: settings.notificationWorkflow !== false,
    notificationSecurity: settings.notificationSecurity !== false,
    notificationSound: settings.notificationSound !== false,
    actionSound: settings.actionSound !== false,
  };
}

function configureNotificationServices(
  userId: string,
  workspaceId: string,
  settings: WorkspaceSettings,
): void {
  emailNotificationService.configure(userId, workspaceId, {
    enabled: settings.notificationEmail,
    frequency: settings.notificationEmailFrequency,
    workflow: settings.notificationWorkflow,
    security: settings.notificationSecurity,
  });
  notificationSoundService.configure({
    notificationEnabled: settings.notificationSound,
    actionEnabled: settings.actionSound,
  });
}

export const settingsService = {
  get(userId: string, workspaceId: string): WorkspaceSettings | null {
    return cache.get(key(userId, workspaceId)) ?? null;
  },

  async refresh(
    userId: string,
    workspaceId: string,
  ): Promise<WorkspaceSettings | null> {
    const query = new URLSearchParams({ userId, workspaceId });
    const response = await apiRequest<Partial<WorkspaceSettings> | null>(
      `/admin/settings?${query}`,
    );
    const settings = response ? normalizeSettings(response) : null;
    if (settings) {
      cache.set(key(userId, workspaceId), settings);
      configureNotificationServices(userId, workspaceId, settings);
    } else {
      cache.delete(key(userId, workspaceId));
      configureNotificationServices(
        userId,
        workspaceId,
        DEFAULT_WORKSPACE_SETTINGS,
      );
    }
    emitDataEvent(EVENT_NAME);
    return settings;
  },

  async save(
    userId: string,
    workspaceId: string,
    data: WorkspaceSettings,
  ): Promise<WorkspaceSettings> {
    const response = await apiRequest<Partial<WorkspaceSettings>>(
      "/admin/settings",
      {
        method: "PUT",
        body: { userId, workspaceId, data, actor: requireApiActor() },
      },
    );
    const settings = normalizeSettings(response);
    cache.set(key(userId, workspaceId), settings);
    configureNotificationServices(userId, workspaceId, settings);
    emitDataEvent(EVENT_NAME);
    return settings;
  },
};
