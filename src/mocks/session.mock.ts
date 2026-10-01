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
  title: "Administratrice de démonstration",
  memberships: [
    {
      workspace: {
        id: "heritia-platform",
        type: "HERITIA",
        name: "Administration HERITIA",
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
        name: "Musée partenaire de Kinshasa",
        scope: "museum:museum-kinshasa",
      },
      roles: [
        {
          id: "museum-curator",
          name: "Responsable des collections",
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
        name: "Espace expert — Amina Kalala",
        scope: "user:usr-demo-admin",
      },
      roles: [
        {
          id: "verified-historian",
          name: "Historienne vérifiée",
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
        name: "École pilote de Lukaya",
        scope: "school:school-lukaya",
      },
      roles: [{ id: "school-admin", name: "Admin École", permissions: ["dashboard.read", "institutions.read", "users.read", "verification.read", "articles.read", "articles.create", "expeditions.read", "notifications.read", "settings.read"] }],
      permissions: ["dashboard.read", "institutions.read", "users.read", "verification.read", "articles.read", "articles.create", "expeditions.read", "notifications.read", "settings.read"],
    },
    {
      workspace: {
        id: "university-kongo",
        type: "UNIVERSITY",
        name: "Université de démonstration du Kongo",
        scope: "university:university-kongo",
      },
      roles: [{ id: "university-admin", name: "Admin Université", permissions: ["dashboard.read", "institutions.read", "users.read", "verification.read", "articles.read", "articles.create", "expeditions.read", "notifications.read", "settings.read"] }],
      permissions: ["dashboard.read", "institutions.read", "users.read", "verification.read", "articles.read", "articles.create", "expeditions.read", "notifications.read", "settings.read"],
    },
    {
      workspace: {
        id: "park-ruki",
        type: "NATIONAL_PARK",
        name: "Parc pilote de la Ruki",
        scope: "national-park:park-ruki",
      },
      roles: [{ id: "park-admin", name: "Admin Parc National", permissions: ["dashboard.read", "institutions.read", "parks.read", "parks.update", "articles.read", "articles.create", "expeditions.read", "notifications.read", "settings.read"] }],
      permissions: ["dashboard.read", "institutions.read", "parks.read", "parks.update", "articles.read", "articles.create", "expeditions.read", "notifications.read", "settings.read"],
    },
  ],
};
