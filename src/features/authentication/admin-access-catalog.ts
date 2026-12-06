import type { WorkspaceType } from "@/shared/types/workspace.types";

export type AdminAccessKind = "CENTRAL" | "INSTITUTION" | "PROFESSIONAL";

export type AdminAccessType =
  | "HERITIA_ADMIN"
  | "SCHOOL_ADMIN"
  | "UNIVERSITY_ADMIN"
  | "MUSEUM_ADMIN"
  | "NATIONAL_PARK_ADMIN"
  | "COMMUNITY_ADMIN"
  | "TEACHER"
  | "RESEARCHER"
  | "HISTORIAN"
  | "ARCHAEOLOGIST"
  | "HERITAGE_PROFESSIONAL"
  | "READING_PROFESSIONAL"
  | "HISTORY_CULTURE_PROFESSIONAL";

export interface AdminAccessDefinition {
  type: AdminAccessType;
  label: string;
  kind: AdminAccessKind;
  workspaceType: WorkspaceType;
  publicRegistration: boolean;
  description: string;
}

/**
 * Catalogue canonique des treize catégories administratives déjà présentes
 * dans HERITIA. Il centralise les libellés utilisés par l'inscription et les
 * contrôles d'accès afin d'éviter les variantes dispersées dans l'interface.
 */
export const ADMIN_ACCESS_CATALOG = [
  {
    type: "HERITIA_ADMIN",
    label: "Administrateur HERITIA",
    kind: "CENTRAL",
    workspaceType: "HERITIA",
    publicRegistration: false,
    description: "Administration centrale et gouvernance de la plateforme.",
  },
  {
    type: "SCHOOL_ADMIN",
    label: "Administrateur d'école",
    kind: "INSTITUTION",
    workspaceType: "SCHOOL",
    publicRegistration: true,
    description: "Gestion d'un établissement scolaire partenaire.",
  },
  {
    type: "UNIVERSITY_ADMIN",
    label: "Administrateur d'université",
    kind: "INSTITUTION",
    workspaceType: "UNIVERSITY",
    publicRegistration: true,
    description: "Gestion d'une université ou d'un établissement supérieur.",
  },
  {
    type: "MUSEUM_ADMIN",
    label: "Administrateur de musée",
    kind: "INSTITUTION",
    workspaceType: "MUSEUM",
    publicRegistration: true,
    description: "Gestion des collections et activités d'un musée.",
  },
  {
    type: "NATIONAL_PARK_ADMIN",
    label: "Administrateur de parc national",
    kind: "INSTITUTION",
    workspaceType: "NATIONAL_PARK",
    publicRegistration: true,
    description: "Gestion du patrimoine naturel d'un parc national.",
  },
  {
    type: "COMMUNITY_ADMIN",
    label: "Administrateur de communauté",
    kind: "INSTITUTION",
    workspaceType: "COMMUNITY",
    publicRegistration: true,
    description: "Animation et modération d'une communauté reconnue.",
  },
  {
    type: "TEACHER",
    label: "Enseignant",
    kind: "PROFESSIONAL",
    workspaceType: "EXPERT",
    publicRegistration: true,
    description: "Création et transmission de contenus éducatifs.",
  },
  {
    type: "RESEARCHER",
    label: "Chercheur",
    kind: "PROFESSIONAL",
    workspaceType: "EXPERT",
    publicRegistration: true,
    description: "Contribution scientifique et documentation des sources.",
  },
  {
    type: "HISTORIAN",
    label: "Historien",
    kind: "PROFESSIONAL",
    workspaceType: "EXPERT",
    publicRegistration: true,
    description: "Analyse historique et validation de récits documentés.",
  },
  {
    type: "ARCHAEOLOGIST",
    label: "Archéologue",
    kind: "PROFESSIONAL",
    workspaceType: "EXPERT",
    publicRegistration: true,
    description: "Documentation archéologique et patrimoniale.",
  },
  {
    type: "HERITAGE_PROFESSIONAL",
    label: "Professionnel du patrimoine",
    kind: "PROFESSIONAL",
    workspaceType: "EXPERT",
    publicRegistration: true,
    description: "Conservation, inventaire et valorisation du patrimoine.",
  },
  {
    type: "READING_PROFESSIONAL",
    label: "Professionnel de la lecture",
    kind: "PROFESSIONAL",
    workspaceType: "EXPERT",
    publicRegistration: true,
    description: "Médiation du livre, des archives et de la lecture.",
  },
  {
    type: "HISTORY_CULTURE_PROFESSIONAL",
    label: "Professionnel de l'histoire et de la culture",
    kind: "PROFESSIONAL",
    workspaceType: "EXPERT",
    publicRegistration: true,
    description: "Transmission culturelle et valorisation de la mémoire.",
  },
] as const satisfies readonly AdminAccessDefinition[];

export const INSTITUTION_ACCESS_TYPES = ADMIN_ACCESS_CATALOG.filter(
  (item) => item.kind === "INSTITUTION",
);

export const PROFESSIONAL_ACCESS_TYPES = ADMIN_ACCESS_CATALOG.filter(
  (item) => item.kind === "PROFESSIONAL",
);

export function getAdminAccessDefinition(type: AdminAccessType) {
  return ADMIN_ACCESS_CATALOG.find((item) => item.type === type);
}
