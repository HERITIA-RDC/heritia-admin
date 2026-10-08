import type {
  ActivityEvent,
  AdministrativeMessage,
  Assignment,
  InternalAdmin,
  UserUpdateRequest,
} from "@/features/governance/types";

export const assignmentMocks: readonly Assignment[] = [
  {
    id: "assignment-review-museum",
    title: "Review museum contributions",
    description: "Review records submitted by the Demo Memory Museum and document each decision.",
    authorId: "demo-super-admin",
    authorName: "Safi Demo",
    assigneeId: "demo-heritia-admin",
    assigneeName: "Amina Demo",
    workspaceId: "heritia-platform",
    workspaceName: "HERITIA Administration",
    relatedResource: "Demo Memory Museum",
    priority: "HIGH",
    dueAt: "2026-10-12T17:00:00+03:00",
    status: "IN_PROGRESS",
    createdAt: "2026-10-05T08:30:00+03:00",
    updatedAt: "2026-10-06T10:10:00+03:00",
  },
  {
    id: "assignment-community-audit",
    title: "Review community reports",
    description: "Review the priority queue without exposing private member data.",
    authorId: "demo-super-admin",
    authorName: "Safi Demo",
    assigneeId: "demo-heritia-admin",
    assigneeName: "Amina Demo",
    workspaceId: "heritia-platform",
    workspaceName: "HERITIA Administration",
    relatedResource: "Communities",
    priority: "NORMAL",
    status: "ASSIGNED",
    createdAt: "2026-10-06T14:00:00+03:00",
    updatedAt: "2026-10-06T14:00:00+03:00",
  },
];

export const messageMocks: readonly AdministrativeMessage[] = [
  {
    id: "message-review-guidance",
    senderId: "demo-super-admin",
    senderName: "Safi Demo",
    recipientIds: ["demo-heritia-admin"],
    recipientNames: ["Amina Demo"],
    subject: "Validation priority",
    body: "Please prioritize content with complete documentary provenance.",
    relatedResource: "Validation queue",
    workspaceId: "heritia-platform",
    workspaceName: "HERITIA Administration",
    priority: "HIGH",
    createdAt: "2026-10-06T08:15:00+03:00",
    readAtBy: {},
  },
];

export const activityMocks: readonly ActivityEvent[] = [
  {
    id: "activity-publication-calao",
    actorId: "demo-heritia-admin",
    actorName: "Amina Demo",
    action: "CONTENT_APPROVED",
    resourceType: "contribution",
    resourceId: "contrib-park-bird-03",
    resourceLabel: "Documented observation of the brown-cheeked hornbill",
    workspaceId: "heritia-platform",
    workspaceName: "HERITIA Administration",
    timestamp: "2026-10-03T11:05:00+03:00",
    metadata: {
      source: "Ruki Demo Park",
      status: "APPROVED",
    },
  },
  {
    id: "activity-permission-admin",
    actorId: "demo-super-admin",
    actorName: "Safi Demo",
    action: "PERMISSIONS_CHANGED",
    resourceType: "internal-admin",
    resourceId: "admin-amina-content",
    resourceLabel: "Amina Demo",
    workspaceId: "heritia-platform",
    workspaceName: "HERITIA Administration",
    timestamp: "2026-10-04T09:30:00+03:00",
    metadata: {
      change: "articles.review added",
    },
  },
];

export const userUpdateRequestMocks: readonly UserUpdateRequest[] = [
  {
    id: "request-user-title",
    targetUserId: "demo-historian-museum",
    targetUserName: "Merveille Demo Historian",
    field: "Public title",
    previousValue: "Historian · Museum admin",
    proposedValue: "Heritage historian",
    justification: "Align the administrative title with the verified public profile.",
    requestedById: "demo-heritia-admin",
    requestedByName: "Amina Demo",
    workspaceId: "heritia-platform",
    workspaceName: "HERITIA Administration",
    status: "PENDING",
    createdAt: "2026-10-06T12:20:00+03:00",
  },
];

export const internalAdminMocks: readonly InternalAdmin[] = [
  {
    id: "admin-museum-collection",
    userId: "demo-historian-museum",
    name: "Merveille Demo Historian",
    email: "historien@demo.heritia.invalid",
    title: "Collections manager",
    role: "Museum Collection Manager",
    workspaceId: "museum-horizon-demo",
    scope: "museum:museum-horizon-demo:collections",
    permissions: [
      "museum.read",
      "museum.collections.create",
      "museum.collections.update",
      "museum.objects.read",
    ],
    status: "ACTIVE",
  },
  {
    id: "admin-school-education",
    userId: "demo-teacher",
    name: "Ines Demo Teacher",
    email: "enseignant@demo.heritia.invalid",
    title: "Learning coordinator",
    role: "School Education Coordinator",
    workspaceId: "school-lukaya-demo",
    scope: "school:school-lukaya-demo:education",
    permissions: [
      "education.content.create",
      "education.content.update",
      "education.content.submit",
    ],
    status: "ACTIVE",
  },
];

