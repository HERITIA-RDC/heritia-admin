import type { WorkspaceSummary } from "@/shared/types/workspace.types";

export function getWorkspaceHome(workspace: WorkspaceSummary) {
  switch (workspace.type) {
    case "SCHOOL":
      return `/school/${workspace.id}`;
    case "UNIVERSITY":
      return `/university/${workspace.id}`;
    case "MUSEUM":
      return `/museum/${workspace.id}`;
    case "NATIONAL_PARK":
      return `/park/${workspace.id}`;
    case "COMMUNITY":
      return `/community/${workspace.id}`;
    case "EXPERT":
      return "/expert";
    case "HERITIA":
    default:
      return "/admin";
  }
}
