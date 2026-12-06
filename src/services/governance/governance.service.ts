import type {
  AdministrativeMessage,
  Assignment,
  AssignmentPriority,
  AssignmentStatus,
  InternalAdmin,
  MessagePriority,
  UserUpdateRequest,
} from "@/features/governance/types";
import {
  assignmentMocks,
  internalAdminMocks,
  messageMocks,
  userUpdateRequestMocks,
} from "@/mocks/governance.mock";
import { activityService } from "@/services/activity/activity.service";
import { notificationService } from "@/services/notifications/notification.service";
import { storageService } from "@/services/storage/storage.service";
import type { Permission } from "@/shared/types";

const ASSIGNMENTS_KEY = "governance:assignments:v1";
const MESSAGES_KEY = "governance:messages:v1";
const REQUESTS_KEY = "governance:user-update-requests:v1";
const INTERNAL_ADMINS_KEY = "governance:internal-admins:v1";

function assignments() {
  return storageService.read<readonly Assignment[]>(ASSIGNMENTS_KEY)
    ?? assignmentMocks;
}

function messages() {
  return storageService.read<readonly AdministrativeMessage[]>(MESSAGES_KEY)
    ?? messageMocks;
}

function requests() {
  return storageService.read<readonly UserUpdateRequest[]>(REQUESTS_KEY)
    ?? userUpdateRequestMocks;
}

function internalAdmins() {
  return storageService.read<readonly InternalAdmin[]>(INTERNAL_ADMINS_KEY)
    ?? internalAdminMocks;
}

function emit() {
  window.dispatchEvent(new CustomEvent("heritia:governance-updated"));
}

export const governanceService = {
  listAssignments(userId: string, canSuperviseAll: boolean) {
    return assignments()
      .filter((item) => canSuperviseAll
        || item.assigneeId === userId
        || item.authorId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  createAssignment(input: {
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
  }) {
    const now = new Date().toISOString();
    const assignment: Assignment = {
      ...input,
      id: `assignment-${crypto.randomUUID()}`,
      status: "ASSIGNED",
      createdAt: now,
      updatedAt: now,
    };
    storageService.write(ASSIGNMENTS_KEY, [assignment, ...assignments()]);

    const message: AdministrativeMessage = {
      id: `message-${crypto.randomUUID()}`,
      threadId: `thread-${crypto.randomUUID()}`,
      senderId: input.authorId,
      senderName: input.authorName,
      recipientIds: [input.assigneeId],
      recipientNames: [input.assigneeName],
      subject: `Assignment: ${input.title}`,
      body: input.description,
      relatedResource: input.relatedResource,
      workspaceId: input.workspaceId,
      workspaceName: input.workspaceName,
      priority: input.priority === "URGENT" ? "URGENT" : input.priority === "HIGH" ? "HIGH" : "NORMAL",
      createdAt: now,
      readAtBy: {},
      importantBy: [],
      archivedBy: [],
    };
    storageService.write(MESSAGES_KEY, [message, ...messages()]);

    notificationService.push({
      targetUserId: input.assigneeId,
      actor: input.authorName,
      action: "vous a assigné une tâche",
      resource: input.title,
      resourceId: assignment.id,
      resourcePath: "/admin/governance?view=assignments",
      workspaceId: input.workspaceId,
      workspaceName: input.workspaceName,
      category: "ASSIGNMENT",
      detail: input.description,
    });
    activityService.record({
      actorId: input.authorId,
      actorName: input.authorName,
      action: "ASSIGNMENT_CREATED",
      resourceType: "assignment",
      resourceId: assignment.id,
      resourceLabel: input.title,
      workspaceId: input.workspaceId,
      workspaceName: input.workspaceName,
      metadata: {
        assignee: input.assigneeName,
        priority: input.priority,
      },
    });
    emit();
    return assignment;
  },

  updateAssignmentStatus(
    id: string,
    status: AssignmentStatus,
    actor: { id: string; name: string },
  ) {
    let updated: Assignment | null = null;
    const now = new Date().toISOString();
    const next = assignments().map((item) => {
      if (item.id !== id) return item;
      updated = { ...item, status, updatedAt: now };
      return updated;
    });
    storageService.write(ASSIGNMENTS_KEY, next);
    if (updated) {
      const item = updated as Assignment;
      activityService.record({
        actorId: actor.id,
        actorName: actor.name,
        action: "ASSIGNMENT_STATUS_CHANGED",
        resourceType: "assignment",
        resourceId: item.id,
        resourceLabel: item.title,
        workspaceId: item.workspaceId,
        workspaceName: item.workspaceName,
        metadata: { status },
      });
    }
    emit();
    return updated;
  },

  listMessages(userId: string, workspaceIds: readonly string[]) {
    return messages()
      .filter((item) => (item.senderId === userId || item.recipientIds.includes(userId))
        && workspaceIds.includes(item.workspaceId))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  sendMessage(input: {
    senderId: string;
    senderName: string;
    recipientId: string;
    recipientName: string;
    subject: string;
    body: string;
    relatedResource?: string;
    workspaceId: string;
    workspaceName: string;
    priority: MessagePriority;
    threadId?: string;
    parentMessageId?: string;
  }) {
    const message: AdministrativeMessage = {
      id: `message-${crypto.randomUUID()}`,
      threadId: input.threadId ?? `thread-${crypto.randomUUID()}`,
      parentMessageId: input.parentMessageId,
      senderId: input.senderId,
      senderName: input.senderName,
      recipientIds: [input.recipientId],
      recipientNames: [input.recipientName],
      subject: input.subject,
      body: input.body,
      relatedResource: input.relatedResource,
      workspaceId: input.workspaceId,
      workspaceName: input.workspaceName,
      priority: input.priority,
      createdAt: new Date().toISOString(),
      readAtBy: {},
      importantBy: [],
      archivedBy: [],
    };
    storageService.write(MESSAGES_KEY, [message, ...messages()]);
    notificationService.push({
      targetUserId: input.recipientId,
      actor: input.senderName,
      action: "vous a envoyé un message",
      resource: input.subject,
      resourceId: message.id,
      resourcePath: "/admin/governance?view=messages",
      workspaceId: input.workspaceId,
      workspaceName: input.workspaceName,
      category: "MESSAGE",
      detail: input.body,
    });
    activityService.record({
      actorId: input.senderId,
      actorName: input.senderName,
      action: "ADMINISTRATIVE_MESSAGE_SENT",
      resourceType: "message",
      resourceId: message.id,
      resourceLabel: input.subject,
      workspaceId: input.workspaceId,
      workspaceName: input.workspaceName,
      metadata: { recipient: input.recipientName },
    });
    emit();
    return message;
  },

  markMessageRead(messageId: string, userId: string) {
    const now = new Date().toISOString();
    storageService.write(MESSAGES_KEY, messages().map((item) => item.id === messageId
      ? { ...item, readAtBy: { ...item.readAtBy, [userId]: now } }
      : item));
    emit();
  },

  toggleMessageImportant(messageId: string, userId: string) {
    storageService.write(MESSAGES_KEY, messages().map((item) => {
      if (item.id !== messageId) return item;
      const current = item.importantBy ?? [];
      return { ...item, importantBy: current.includes(userId) ? current.filter((id) => id !== userId) : [...current, userId] };
    }));
    emit();
  },

  toggleMessageArchived(messageId: string, userId: string) {
    storageService.write(MESSAGES_KEY, messages().map((item) => {
      if (item.id !== messageId) return item;
      const current = item.archivedBy ?? [];
      return { ...item, archivedBy: current.includes(userId) ? current.filter((id) => id !== userId) : [...current, userId] };
    }));
    emit();
  },

  listUserUpdateRequests() {
    return [...requests()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  requestUserUpdate(input: Omit<UserUpdateRequest, "id" | "status" | "createdAt">) {
    const request: UserUpdateRequest = {
      ...input,
      id: `request-${crypto.randomUUID()}`,
      status: "PENDING",
      createdAt: new Date().toISOString(),
    };
    storageService.write(REQUESTS_KEY, [request, ...requests()]);
    notificationService.push({
      targetUserId: "demo-super-admin",
      actor: input.requestedByName,
      action: "a demandé une modification de profil utilisateur",
      resource: input.targetUserName,
      resourceId: request.id,
      resourcePath: "/admin/users?view=requests",
      workspaceId: input.workspaceId,
      workspaceName: input.workspaceName,
      category: "PERMISSION",
      detail: `${input.field} : ${input.previousValue} → ${input.proposedValue}`,
    });
    activityService.record({
      actorId: input.requestedById,
      actorName: input.requestedByName,
      action: "USER_UPDATE_REQUESTED",
      resourceType: "user",
      resourceId: input.targetUserId,
      resourceLabel: input.targetUserName,
      workspaceId: input.workspaceId,
      workspaceName: input.workspaceName,
      metadata: {
        field: input.field,
        justification: input.justification,
      },
    });
    emit();
    return request;
  },

  reviewUserUpdateRequest(
    id: string,
    approved: boolean,
    reviewer: { id: string; name: string },
  ) {
    let reviewed: UserUpdateRequest | null = null;
    const next = requests().map((item) => {
      if (item.id !== id) return item;
      reviewed = {
        ...item,
        status: approved ? "APPROVED" : "REJECTED",
        reviewedAt: new Date().toISOString(),
        reviewedBy: reviewer.name,
      };
      return reviewed;
    });
    storageService.write(REQUESTS_KEY, next);
    if (reviewed) {
      const item = reviewed as UserUpdateRequest;
      notificationService.push({
        targetUserId: item.requestedById,
        actor: reviewer.name,
        action: approved ? "a approuvé votre demande" : "a rejeté votre demande",
        resource: item.targetUserName,
        resourceId: item.id,
        resourcePath: "/admin/users?view=requests",
        workspaceId: item.workspaceId,
        workspaceName: item.workspaceName,
        category: "PERMISSION",
        detail: `${item.field} : ${item.proposedValue}`,
      });
      activityService.record({
        actorId: reviewer.id,
        actorName: reviewer.name,
        action: approved ? "USER_UPDATE_APPROVED" : "USER_UPDATE_REJECTED",
        resourceType: "user-update-request",
        resourceId: item.id,
        resourceLabel: item.targetUserName,
        workspaceId: item.workspaceId,
        workspaceName: item.workspaceName,
        metadata: {
          field: item.field,
          proposedValue: item.proposedValue,
        },
      });
    }
    emit();
    return reviewed;
  },

  listInternalAdmins(workspaceId?: string) {
    const admins = internalAdmins();
    return workspaceId
      ? admins.filter((item) => item.workspaceId === workspaceId)
      : admins;
  },

  inviteInternalAdmin(input: {
    userId: string;
    name: string;
    email: string;
    title: string;
    role: string;
    workspaceId: string;
    workspaceName: string;
    scope: string;
    permissions: readonly Permission[];
    actorId: string;
    actorName: string;
  }) {
    const admin: InternalAdmin = {
      id: `internal-admin-${crypto.randomUUID()}`,
      userId: input.userId,
      name: input.name,
      email: input.email,
      title: input.title,
      role: input.role,
      workspaceId: input.workspaceId,
      scope: input.scope,
      permissions: input.permissions,
      status: "INVITED",
    };
    storageService.write(INTERNAL_ADMINS_KEY, [admin, ...internalAdmins()]);
    notificationService.push({
      targetUserId: input.userId,
      actor: input.actorName,
      action: "vous a invité comme administrateur de l’espace",
      resource: input.workspaceName,
      resourceId: admin.id,
      resourcePath: "/settings",
      workspaceId: input.workspaceId,
      workspaceName: input.workspaceName,
      category: "PERMISSION",
      detail: `${input.role} · ${input.scope}`,
    });
    activityService.record({
      actorId: input.actorId,
      actorName: input.actorName,
      action: "INTERNAL_ADMIN_INVITED",
      resourceType: "internal-admin",
      resourceId: admin.id,
      resourceLabel: input.name,
      workspaceId: input.workspaceId,
      workspaceName: input.workspaceName,
      metadata: { role: input.role, scope: input.scope },
    });
    emit();
    return admin;
  },

  updateInternalAdminPermissions(input: {
    id: string;
    permissions: readonly Permission[];
    actorId: string;
    actorName: string;
    workspaceName: string;
  }) {
    let updated: InternalAdmin | null = null;
    const next = internalAdmins().map((item) => {
      if (item.id !== input.id) return item;
      updated = { ...item, permissions: input.permissions };
      return updated;
    });
    storageService.write(INTERNAL_ADMINS_KEY, next);
    if (updated) {
      const item = updated as InternalAdmin;
      activityService.record({
        actorId: input.actorId,
        actorName: input.actorName,
        action: "PERMISSIONS_CHANGED",
        resourceType: "internal-admin",
        resourceId: item.id,
        resourceLabel: item.name,
        workspaceId: item.workspaceId,
        workspaceName: input.workspaceName,
        metadata: {
          permissions: item.permissions.join(", "),
        },
      });
    }
    emit();
    return updated;
  },
};
