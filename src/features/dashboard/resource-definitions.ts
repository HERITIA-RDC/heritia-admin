import type { ContentStatus } from "@/shared/components/feedback/status-badge";
import type { Permission } from "@/shared/types";

export type FeatureDomain =
  | "users"
  | "institutions"
  | "verification"
  | "articles"
  | "museum"
  | "parks"
  | "explorer"
  | "chronology"
  | "expeditions"
  | "communities"
  | "moderation"
  | "notifications"
  | "audit"
  | "settings";

export interface ResourceRecord {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  owner: string;
  updatedAt: string;
  status: ContentStatus;
  detail: string;
}

export interface ResourceDefinition {
  domain: FeatureDomain;
  title: string;
  eyebrow: string;
  description: string;
  singular: string;
  permission: Permission;
  createPermission?: Permission;
  primaryAction: string;
  categories: readonly string[];
}

export const resourceDefinitions: Record<FeatureDomain, ResourceDefinition> = {
  users: { domain: "users", title: "Utilisateurs", eyebrow: "Administration plateforme", description: "Recherchez les profils autorisés et contrôlez leurs accès par espace de travail.", singular: "utilisateur", permission: "users.read", createPermission: "users.update", primaryAction: "Inviter un utilisateur", categories: ["Administration", "Expertise", "Institution"] },
  institutions: { domain: "institutions", title: "Institutions", eyebrow: "Partenaires HERITIA", description: "Suivez les écoles, universités, musées et parcs sans exposer leurs documents privés.", singular: "institution", permission: "institutions.read", createPermission: "institutions.update", primaryAction: "Ajouter une institution", categories: ["École", "Université", "Musée", "Parc national"] },
  verification: { domain: "verification", title: "Vérifications", eyebrow: "Confiance et conformité", description: "Examinez séparément le profil, les justificatifs privés et l’historique de décision.", singular: "demande", permission: "verification.read", createPermission: "verification.review", primaryAction: "Ouvrir la file", categories: ["Profil expert", "Institution", "Responsable"] },
  articles: { domain: "articles", title: "Articles", eyebrow: "Contenus éditoriaux", description: "Créez, révisez et publiez des articles en conservant leurs sources et leur statut éditorial.", singular: "article", permission: "articles.read", createPermission: "articles.create", primaryAction: "Créer un article", categories: ["Histoire", "Patrimoine", "Culture", "Nature"] },
  museum: { domain: "museum", title: "Musée", eyebrow: "Collections et patrimoine", description: "Gérez collections, objets, archives, médias et expositions dans un catalogue traçable.", singular: "élément de musée", permission: "museum.read", createPermission: "museum.update", primaryAction: "Ajouter au catalogue", categories: ["Collection", "Objet", "Exposition", "Archive", "Média"] },
  parks: { domain: "parks", title: "Parcs nationaux", eyebrow: "Patrimoine naturel", description: "Structurez espèces, habitats, observations et programmes de conservation documentés.", singular: "donnée naturelle", permission: "parks.read", createPermission: "parks.update", primaryAction: "Ajouter une observation", categories: ["Espèce", "Habitat", "Observation", "Programme"] },
  explorer: { domain: "explorer", title: "Explorer", eyebrow: "Connaissances reliées", description: "Préparez les histoires, royaumes, langues et peuples affichés dans l’expérience publique.", singular: "sujet Explorer", permission: "explorer.read", createPermission: "explorer.update", primaryAction: "Créer un sujet", categories: ["Histoire", "Royaume", "Langue", "Peuple"] },
  chronology: { domain: "chronology", title: "Chronologie", eyebrow: "Repères historiques", description: "Vérifiez périodes, événements, personnages, dates et relations dans leur contexte.", singular: "repère chronologique", permission: "chronology.read", createPermission: "chronology.update", primaryAction: "Ajouter un événement", categories: ["Période", "Événement", "Personnage", "Relation"] },
  expeditions: { domain: "expeditions", title: "Expéditions", eyebrow: "Parcours pédagogiques", description: "Composez activités, fragments, quiz et étapes à partir des données enregistrées.", singular: "expédition", permission: "expeditions.read", createPermission: "expeditions.update", primaryAction: "Créer une expédition", categories: ["Expédition", "Activité", "Fragment", "Quiz"] },
  communities: { domain: "communities", title: "Communautés", eyebrow: "Discussions et contributions", description: "Distinguez opinions, discussions, propositions documentaires et contenus officiellement validés.", singular: "contribution", permission: "communities.read", createPermission: "communities.moderate", primaryAction: "Examiner les contributions", categories: ["Discussion", "Proposition", "Signalement", "Pièce jointe"] },
  moderation: { domain: "moderation", title: "Modération", eyebrow: "Sécurité des communautés", description: "Analysez le contenu, l’auteur, le contexte et l’historique avant toute décision sensible.", singular: "signalement", permission: "moderation.read", createPermission: "moderation.decide", primaryAction: "Traiter la file", categories: ["Contenu", "Commentaire", "Média", "Compte"] },
  notifications: { domain: "notifications", title: "Notifications", eyebrow: "Centre d’activité", description: "Retrouvez les décisions, assignations et alertes utiles à l’espace de travail actif.", singular: "notification", permission: "notifications.read", primaryAction: "Tout marquer comme lu", categories: ["Validation", "Assignation", "Système", "Mention"] },
  audit: { domain: "audit", title: "Journal d’audit", eyebrow: "Traçabilité", description: "Consultez les actions enregistrées par acteur, ressource, espace de travail et horodatage.", singular: "événement d’audit", permission: "audit.read", primaryAction: "Exporter la vue", categories: ["Publication", "Accès", "Vérification", "Configuration"] },
  settings: { domain: "settings", title: "Paramètres", eyebrow: "Configuration de l’espace de travail", description: "Gérez les informations et préférences du contexte actif.", singular: "paramètre", permission: "settings.read", createPermission: "settings.update", primaryAction: "Enregistrer les paramètres", categories: ["Profil", "Notifications", "Affichage", "Sécurité"] },
};
