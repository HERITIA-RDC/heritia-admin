import type { Permission } from "@/shared/types";

export type AssignmentStatus =
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export type AssignmentPriority = "LOW" | "NORMAL" | "HIGH" | "URGENT";

export interface Assignment {
  id: string;
  title: string;
  description: string;
  authorId: string;
  authorName: string;
  assigneeId: string;
  assigneeName: string;
  workspaceId: string;
  workspaceName: string;
  relatedResource?: string;
  priority: AssignmentPriority;
  dueAt?: string;
  status: AssignmentStatus;
  createdAt: string;
  updatedAt: string;
}

export type MessagePriority = "NORMAL" | "HIGH" | "URGENT";

export interface AdministrativeMessage {
  id: string;
  threadId: string;
  parentMessageId?: string;
  senderId: string;
  senderName: string;
  recipientIds: readonly string[];
  recipientNames: readonly string[];
  subject: string;
  body: string;
  relatedResource?: string;
  workspaceId: string;
  workspaceName: string;
  priority: MessagePriority;
  createdAt: string;
  readAtBy: Readonly<Record<string, string>>;
  importantBy: readonly string[];
  archivedBy: readonly string[];
}

export interface ActivityEvent {
  id: string;
  actorId: string;
  actorName: string;
  action: string;
  resourceType: string;
  resourceId: string;
  resourceLabel: string;
  workspaceId: string;
  workspaceName: string;
  timestamp: string;
  metadata: Readonly<Record<string, string>>;
}

export type PermissionRequestStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface UserUpdateRequest {
  id: string;
  targetUserId: string;
  targetUserName: string;
  field: string;
  previousValue: string;
  proposedValue: string;
  justification: string;
  requestedById: string;
  requestedByName: string;
  workspaceId: string;
  workspaceName: string;
  status: PermissionRequestStatus;
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export interface InternalAdmin {
  id: string;
  userId: string;
  name: string;
  email: string;
  title: string;
  role: string;
  workspaceId: string;
  scope: string;
  permissions: readonly Permission[];
  status: "ACTIVE" | "INVITED" | "SUSPENDED";
}
