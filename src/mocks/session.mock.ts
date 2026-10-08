import type { Permission } from "@/shared/types";
import type { WorkspaceMembership } from "@/shared/types/workspace.types";

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  title: string;
  memberships: readonly WorkspaceMembership[];
}

const platformPermissions = [
  "dashboard.read",
  "users.read",
  "users.update",
  "institutions.read",
  "institutions.update",
  "verification.read",
  "verification.review",
  "articles.read",
  "articles.create",
  "articles.update",
  "articles.review",
  "articles.publish",
  "museum.read",
  "museum.update",
  "parks.read",
  "parks.update",
  "explorer.read",
  "explorer.update",
  "chronology.read",
  "chronology.update",
  "expeditions.read",
  "expeditions.update",
  "communities.read",
  "communities.moderate",
  "moderation.read",
  "moderation.decide",
  "notifications.read",
  "audit.read",
  "settings.read",
  "settings.update",
] as const satisfies readonly Permission[];

export const demoUser: DemoUser = {
  id: "usr-demo-admin",
  name: "Amina Kalala",
  email: "admin@heritia.demo",
  title: "Demo administrator",
  memberships: [
    {
      workspace: {
        id: "heritia-platform",
        type: "HERITIA",
        name: "HERITIA Administration",
        scope: "platform",
      },
      roles: [
        {
          id: "heritia-admin",
          name: "HERITIA Admin",
          permissions: platformPermissions,
        },
      ],
      permissions: platformPermissions,
    },
    {
      workspace: {
        id: "museum-kinshasa",
        type: "MUSEUM",
        name: "Kinshasa Partner Museum",
        scope: "museum:museum-kinshasa",
      },
      roles: [
        {
          id: "museum-curator",
          name: "Collections manager",
          permissions: [
            "dashboard.read",
            "museum.read",
            "museum.update",
            "articles.read",
            "articles.create",
            "notifications.read",
            "settings.read",
          ],
        },
      ],
      permissions: [
        "dashboard.read",
        "museum.read",
        "museum.update",
        "articles.read",
        "articles.create",
        "notifications.read",
        "settings.read",
      ],
    },
    {
      workspace: {
        id: "expert-amina-kalala",
        type: "EXPERT",
        name: "Expert workspace — Amina Kalala",
        scope: "user:usr-demo-admin",
      },
      roles: [
        {
          id: "verified-historian",
          name: "Verified historian",
          permissions: [
            "dashboard.read",
            "articles.read",
            "articles.create",
            "verification.read",
            "notifications.read",
            "settings.read",
          ],
        },
      ],
      permissions: [
        "dashboard.read",
        "articles.read",
        "articles.create",
        "verification.read",
        "notifications.read",
        "settings.read",
      ],
    },
    {
      workspace: {
        id: "school-lukaya",
        type: "SCHOOL",
        name: "Lukaya Pilot School",
        scope: "school:school-lukaya",
      },
      roles: [{ id: "school-admin", name: "School admin", permissions: ["dashboard.read", "institutions.read", "users.read", "verification.read", "articles.read", "articles.create", "expeditions.read", "notifications.read", "settings.read"] }],
      permissions: ["dashboard.read", "institutions.read", "users.read", "verification.read", "articles.read", "articles.create", "expeditions.read", "notifications.read", "settings.read"],
    },
    {
      workspace: {
        id: "university-kongo",
        type: "UNIVERSITY",
        name: "Kongo Demo University",
        scope: "university:university-kongo",
      },
      roles: [{ id: "university-admin", name: "University admin", permissions: ["dashboard.read", "institutions.read", "users.read", "verification.read", "articles.read", "articles.create", "expeditions.read", "notifications.read", "settings.read"] }],
      permissions: ["dashboard.read", "institutions.read", "users.read", "verification.read", "articles.read", "articles.create", "expeditions.read", "notifications.read", "settings.read"],
    },
    {
      workspace: {
        id: "park-ruki",
        type: "NATIONAL_PARK",
        name: "Ruki Pilot Park",
        scope: "national-park:park-ruki",
      },
      roles: [{ id: "park-admin", name: "National Park Admin", permissions: ["dashboard.read", "institutions.read", "parks.read", "parks.update", "articles.read", "articles.create", "expeditions.read", "notifications.read", "settings.read"] }],
      permissions: ["dashboard.read", "institutions.read", "parks.read", "parks.update", "articles.read", "articles.create", "expeditions.read", "notifications.read", "settings.read"],
    },
  ],
};

