export type EmailNotificationFrequency = "IMMEDIATE" | "DAILY" | "WEEKLY";

export interface EmailNotificationPreferences {
  enabled: boolean;
  frequency: EmailNotificationFrequency;
  workflow: boolean;
  security: boolean;
}

const preferences = new Map<string, EmailNotificationPreferences>();

function key(userId: string, workspaceId: string): string {
  return `${userId}:${workspaceId}`;
}

export const emailNotificationService = {
  configure(
    userId: string,
    workspaceId: string,
    nextPreferences: EmailNotificationPreferences,
  ): void {
    preferences.set(key(userId, workspaceId), nextPreferences);
  },

  get(
    userId: string,
    workspaceId: string,
  ): EmailNotificationPreferences | null {
    return preferences.get(key(userId, workspaceId)) ?? null;
  },

  isEnabledFor(
    userId: string,
    workspaceId: string,
    category: "WORKFLOW" | "SECURITY",
  ): boolean {
    const current = preferences.get(key(userId, workspaceId));
    if (!current?.enabled) return false;
    return category === "WORKFLOW" ? current.workflow : current.security;
  },
};
