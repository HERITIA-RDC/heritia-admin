import type {
  ContentImpact,
  ContributionType,
  HeritiaRelationType,
  MediaType,
} from "@/features/contributions/types";

export const contributionTypeLabels: Record<ContributionType, string> = {
  ARTICLE: "Article",
  MUSEUM_OBJECT: "Objet de musée",
  RESEARCH: "Recherche",
  EDUCATIONAL_RESOURCE: "Ressource pédagogique",
  PARK_OBSERVATION: "Observation de parc",
  HERITAGE_RECORD: "Fiche patrimoniale",
  STORY: "Récit",
  ARCHIVE: "Archive",
  NATURAL_HERITAGE: "Patrimoine naturel",
  EXPEDITION: "Expédition",
  COMMUNITY_CONTRIBUTION: "Contribution communautaire",
  EVENT: "Événement",
  MULTIMEDIA_REPORT: "Reportage multimédia",
};

export const contentImpactLabels: Record<ContentImpact, string> = {
  LOCAL: "Locale",
  INSTITUTIONAL: "Institutionnelle",
  REGIONAL: "Régionale",
  NATIONAL: "Nationale",
  GLOBAL: "Mondiale",
};

export const relationLabels: Record<HeritiaRelationType, string> = {
  EXPLORER: "Explorer",
  CHRONOLOGY: "Chronologie",
  MUSEUM: "Musée",
  PARK: "Parc",
  MAP: "Carte",
  EXPEDITION: "Expédition",
  QUIZ: "Quiz",
  COMMUNITY: "Communauté",
  GUARDIAN: "Gardien",
  PASSPORT: "Passeport",
  BADGE: "Badge",
};

export const mediaTypeLabels: Record<MediaType, string> = {
  IMAGE: "Image",
  DOCUMENT: "Document",
  PDF: "PDF",
  VIDEO: "Vidéo",
  AUDIO: "Audio",
};
