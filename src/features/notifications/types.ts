export type NotificationCategory =
  | "CONTRIBUTION"
  | "REVIEW"
  | "REVISION_REQUIRED"
  | "APPROVAL"
  | "PUBLICATION"
  | "REJECTION"
  | "VERIFICATION"
  | "ASSIGNMENT"
  | "MESSAGE"
  | "PERMISSION"
  | "EXPEDITION"
  | "PLAYER"
  | "WORKSPACE"
  | "SECURITY"
  | "SYSTEM";

export interface HeritiaNotification {
  id: string;
  targetUserId: string;
  actor: string;
  action: string;
  resource: string;
  resourceId?: string;
  resourcePath?: string;
  workspaceId: string;
  workspaceName: string;
  category: NotificationCategory;
  createdAt: string;
  read: boolean;
  detail: string;
}
