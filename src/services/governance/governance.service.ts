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
  apiRequest,
  requireApiActor,
} from "@/services/api/api-client";
import { emitDataEvent, replaceById } from "@/services/api/cache";
import type { Permission } from "@/shared/types";

interface PaginatedMessages {
  items: readonly AdministrativeMessage[];
}

const EVENT_NAME = "heritia:governance-updated";
let assignmentCache: readonly Assignment[] = [];
let messageCache: readonly AdministrativeMessage[] = [];
let requestCache: readonly UserUpdateRequest[] = [];
let internalAdminCache: readonly InternalAdmin[] = [];

function emit(): void {
  emitDataEvent(EVENT_NAME);
}

export const governanceService = {
  async refreshMessages(): Promise<void> {
    const messages = await apiRequest<PaginatedMessages>("/admin/messages?pageSize=100");
    messageCache = messages.items;
    emit();
  },

  async refresh(
    userId: string,
    workspaceIds: readonly string[],
    canSuperviseAll: boolean,
  ): Promise<void> {
    const workspaceQuery = workspaceIds.join(",");
    const [assignments, messages, requests, internalAdmins] = await Promise.all([
      apiRequest<readonly Assignment[]>(
        `/admin/assignments?userId=${encodeURIComponent(userId)}&workspaceIds=${encodeURIComponent(workspaceQuery)}&canSuperviseAll=${canSuperviseAll}`,
      ),
      apiRequest<PaginatedMessages>(
        `/admin/messages?userId=${encodeURIComponent(userId)}&workspaceIds=${encodeURIComponent(workspaceQuery)}&pageSize=100`,
      ),
      apiRequest<readonly UserUpdateRequest[]>(
        "/admin/user-update-requests",
      ),
      apiRequest<readonly InternalAdmin[]>("/admin/internal-admins"),
    ]);
    assignmentCache = assignments;
    messageCache = messages.items;
    requestCache = requests;
    internalAdminCache = internalAdmins;
    emit();
  },

  listAssignments(userId: string, canSuperviseAll: boolean): readonly Assignment[] {
    return assignmentCache
      .filter((item) => canSuperviseAll
        || item.assigneeId === userId
        || item.authorId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async createAssignment(input: {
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
  }): Promise<Assignment> {
    const item = await apiRequest<Assignment>("/admin/assignments", {
      method: "POST",
      body: {
        actor: requireApiActor(),
        title: input.title,
        description: input.description,
        assigneeId: input.assigneeId,
        assigneeName: input.assigneeName,
        relatedResource: input.relatedResource,
        priority: input.priority,
        dueAt: input.dueAt,
      },
    });
    assignmentCache = replaceById(assignmentCache, item);
    emit();
    return item;
  },

  async updateAssignmentStatus(
    id: string,
    status: AssignmentStatus,
    actor: { id: string; name: string },
  ): Promise<Assignment> {
    void actor;
    const item = await apiRequest<Assignment>(`/admin/assignments/${id}`, {
      method: "PATCH",
      body: { actor: requireApiActor(), status },
    });
    assignmentCache = replaceById(assignmentCache, item);
    emit();
    return item;
  },

  listMessages(
    userId: string,
    workspaceIds: readonly string[],
  ): readonly AdministrativeMessage[] {
    void workspaceIds;
    return messageCache
      .filter((item) => item.recipientIds.includes(userId) || item.senderId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async sendMessage(input: {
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
  }): Promise<AdministrativeMessage> {
    const item = await apiRequest<AdministrativeMessage>("/admin/messages", {
      method: "POST",
      confirmationHandled: true,
      body: {
        actor: requireApiActor(),
        threadId: input.threadId,
        parentMessageId: input.parentMessageId,
        recipientIds: [input.recipientId],
        recipientNames: [input.recipientName],
        subject: input.subject,
        body: input.body,
        relatedResource: input.relatedResource,
        priority: input.priority,
      },
    });
    messageCache = replaceById(messageCache, item);
    emit();
    return item;
  },

  async markMessageRead(messageId: string, userId: string): Promise<void> {
    await apiRequest(`/admin/messages/${messageId}/read`, {
      method: "POST",
      body: { userId },
      confirmationHandled: true,
    });
    const timestamp = new Date().toISOString();
    messageCache = messageCache.map((item) => item.id === messageId
      ? { ...item, readAtBy: { ...item.readAtBy, [userId]: timestamp } }
      : item);
    emit();
  },

  async toggleMessageImportant(messageId: string, userId: string): Promise<void> {
    await apiRequest(`/admin/messages/${messageId}/important`, {
      method: "POST",
      body: { userId },
    });
    messageCache = messageCache.map((item) => {
      if (item.id !== messageId) return item;
      return {
        ...item,
        importantBy: item.importantBy.includes(userId)
          ? item.importantBy.filter((id) => id !== userId)
          : [...item.importantBy, userId],
      };
    });
    emit();
  },

  async toggleMessageArchived(messageId: string, userId: string): Promise<void> {
    await apiRequest(`/admin/messages/${messageId}/archive`, {
      method: "POST",
      body: { userId },
    });
    messageCache = messageCache.map((item) => {
      if (item.id !== messageId) return item;
      return {
        ...item,
        archivedBy: item.archivedBy.includes(userId)
          ? item.archivedBy.filter((id) => id !== userId)
          : [...item.archivedBy, userId],
      };
    });
    emit();
  },

  listUserUpdateRequests(): readonly UserUpdateRequest[] {
    return [...requestCache].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async requestUserUpdate(
    input: Omit<UserUpdateRequest, "id" | "status" | "createdAt">,
  ): Promise<UserUpdateRequest> {
    const item = await apiRequest<UserUpdateRequest>(
      "/admin/user-update-requests",
      {
        method: "POST",
        body: {
          actor: requireApiActor(),
          targetUserId: input.targetUserId,
          targetUserName: input.targetUserName,
          field: input.field,
          previousValue: input.previousValue,
          proposedValue: input.proposedValue,
          justification: input.justification,
        },
      },
    );
    requestCache = replaceById(requestCache, item);
    emit();
    return item;
  },

  async reviewUserUpdateRequest(
    id: string,
    approved: boolean,
    reviewer: { id: string; name: string },
  ): Promise<UserUpdateRequest> {
    void reviewer;
    const item = await apiRequest<UserUpdateRequest>(
      `/admin/user-update-requests/${id}/review`,
      {
        method: "POST",
        body: { actor: requireApiActor(), approved },
      },
    );
    requestCache = replaceById(requestCache, item);
    emit();
    return item;
  },

  listInternalAdmins(workspaceId?: string): readonly InternalAdmin[] {
    return workspaceId
      ? internalAdminCache.filter((item) => item.workspaceId === workspaceId)
      : internalAdminCache;
  },

  async inviteInternalAdmin(input: {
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
  }): Promise<InternalAdmin> {
    const item = await apiRequest<InternalAdmin>("/admin/internal-admins", {
      method: "POST",
      body: {
        actor: requireApiActor(),
        userId: input.userId,
        name: input.name,
        email: input.email,
        title: input.title,
        role: input.role,
        scope: input.scope,
        permissions: input.permissions,
      },
    });
    internalAdminCache = replaceById(internalAdminCache, item);
    emit();
    return item;
  },

  async updateInternalAdminPermissions(input: {
    id: string;
    permissions: readonly Permission[];
    actorId: string;
    actorName: string;
    workspaceName: string;
  }): Promise<InternalAdmin> {
    const item = await apiRequest<InternalAdmin>(
      `/admin/internal-admins/${input.id}/permissions`,
      {
        method: "PATCH",
        body: {
          actor: requireApiActor(),
          permissions: input.permissions,
        },
      },
    );
    internalAdminCache = replaceById(internalAdminCache, item);
    emit();
    return item;
  },
};
