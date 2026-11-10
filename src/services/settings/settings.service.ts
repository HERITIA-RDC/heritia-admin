import { apiRequest, requireApiActor } from "@/services/api/api-client";
import { emitDataEvent } from "@/services/api/cache";

export interface WorkspaceSettings {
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
  notificationWorkflow: boolean;
  notificationSecurity: boolean;
  language: "fr" | "en";
  timezone: string;
  density: string;
}

const EVENT_NAME = "heritia:settings-updated";
const cache = new Map<string, WorkspaceSettings>();

function key(userId: string, workspaceId: string): string {
  return `${userId}:${workspaceId}`;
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
    const settings = await apiRequest<WorkspaceSettings | null>(
      `/admin/settings?${query}`,
    );
    if (settings) cache.set(key(userId, workspaceId), settings);
    else cache.delete(key(userId, workspaceId));
    emitDataEvent(EVENT_NAME);
    return settings;
  },

  async save(
    userId: string,
    workspaceId: string,
    data: WorkspaceSettings,
  ): Promise<WorkspaceSettings> {
    const settings = await apiRequest<WorkspaceSettings>("/admin/settings", {
      method: "PUT",
      body: { userId, workspaceId, data, actor: requireApiActor() },
    });
    cache.set(key(userId, workspaceId), settings);
    emitDataEvent(EVENT_NAME);
    return settings;
  },
};
