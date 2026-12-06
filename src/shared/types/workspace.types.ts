import type {
  Permission,
  Role,
} from "./access.types";

export type WorkspaceType =
  | "HERITIA"
  | "SCHOOL"
  | "UNIVERSITY"
  | "MUSEUM"
  | "NATIONAL_PARK"
  | "COMMUNITY"
  | "EXPERT";

export interface WorkspaceSummary {
  id: string;
  type: WorkspaceType;
  name: string;
  scope?: string;
}

/**
 * Une appartenance conserve les rôles et permissions propres au contexte.
 * Elle permet à un même utilisateur d'accéder à plusieurs workspaces.
 */
export interface WorkspaceMembership {
  workspace: WorkspaceSummary;
  roles: readonly Role[];
  permissions: readonly Permission[];
}
