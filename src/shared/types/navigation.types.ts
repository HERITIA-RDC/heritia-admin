import type {
  LucideIcon,
} from "lucide-react";

import type {
  Permission,
} from "./access.types";

/**
 * Décrit une destination sans définir les menus propres aux futurs portals.
 */
export interface NavigationItem {
  id: string;
  label: string;
  path: string;
  icon?: LucideIcon;
  requiredPermission?: Permission;
}
