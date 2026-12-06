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
  records: readonly ResourceRecord[];
}

const record = (
  id: string,
  title: string,
  subtitle: string,
  category: string,
  owner: string,
  status: ContentStatus,
  detail: string,
  updatedAt = "Aujourd’hui, 09:30",
): ResourceRecord => ({
  id,
  title,
  subtitle,
  category,
  owner,
  status,
  detail,
  updatedAt,
});

export const resourceDefinitions: Record<
  FeatureDomain,
  ResourceDefinition
> = {
  users: {
    domain: "users",
    title: "Utilisateurs",
    eyebrow: "Administration plateforme",
    description:
      "Recherchez les profils autorisés et contrôlez leurs accès par espace de travail.",
    singular: "utilisateur",
    permission: "users.read",
    createPermission: "users.update",
    primaryAction: "Inviter un utilisateur",
    categories: ["Administration", "Expertise", "Institution"],
    records: [
      record("usr-01", "Merveille Luyeye", "Historienne", "Expertise", "HERITIA", "verified", "Deux espaces de travail actifs · dernière connexion hier"),
      record("usr-02", "Patrick Ilunga", "Responsable des collections", "Institution", "Musée partenaire", "pending", "Invitation acceptée · accès à confirmer"),
      record("usr-03", "Sarah Mbala", "Éditrice documentaire", "Administration", "HERITIA", "verified", "Accès articles et chronologie"),
    ],
  },
  institutions: {
    domain: "institutions",
    title: "Institutions",
    eyebrow: "Partenaires HERITIA",
    description:
      "Suivez les écoles, universités, musées et parcs sans exposer leurs documents privés.",
    singular: "institution",
    permission: "institutions.read",
    createPermission: "institutions.update",
    primaryAction: "Ajouter une institution",
    categories: ["École", "Université", "Musée", "Parc national"],
    records: [
      record("ins-01", "Musée partenaire de Kinshasa", "Profil institutionnel complet", "Musée", "Équipe patrimoine", "verified", "Responsable : Patrick Ilunga · 18 collections"),
      record("ins-02", "Université de démonstration du Kongo", "Dossier en cours de revue", "Université", "Pôle académique", "under_review", "Deux justificatifs privés à vérifier"),
      record("ins-03", "Parc pilote de la Ruki", "Informations publiques validées", "Parc national", "Pôle nature", "approved", "Programme de conservation actif"),
    ],
  },
  verification: {
    domain: "verification",
    title: "Vérifications",
    eyebrow: "Confiance et conformité",
    description:
      "Examinez séparément le profil, les justificatifs privés et l’historique de décision.",
    singular: "demande",
    permission: "verification.read",
    createPermission: "verification.review",
    primaryAction: "Ouvrir la file",
    categories: ["Profil expert", "Institution", "Responsable"],
    records: [
      record("ver-01", "Dossier de Kabeya Nsimba", "Documents soumis le 28 septembre", "Profil expert", "Cellule vérification", "under_review", "Diplôme et attestation · accès restreint"),
      record("ver-02", "Université de démonstration du Kongo", "Révision demandée", "Institution", "Cellule vérification", "pending", "Adresse institutionnelle à confirmer"),
      record("ver-03", "Responsable Parc Ruki", "Décision documentée", "Responsable", "Cellule vérification", "verified", "Vérifié le 25 septembre"),
    ],
  },
  articles: {
    domain: "articles",
    title: "Articles",
    eyebrow: "Contenus éditoriaux",
    description:
      "Créez, révisez et publiez des articles en conservant leurs sources et leur statut éditorial.",
    singular: "article",
    permission: "articles.read",
    createPermission: "articles.create",
    primaryAction: "Créer un article",
    categories: ["Histoire", "Patrimoine", "Culture", "Nature"],
    records: [
      record("art-01", "Les routes anciennes du fleuve Congo", "7 sources documentaires", "Histoire", "Sarah Mbala", "under_review", "Relecture historique assignée à Merveille Luyeye"),
      record("art-02", "Masques et transmission des savoirs", "Version 3", "Patrimoine", "Équipe Musée", "approved", "Prêt pour publication"),
      record("art-03", "Forêts humides et mémoire locale", "Brouillon collaboratif", "Nature", "Pôle nature", "draft", "Deux sections restent à sourcer"),
    ],
  },
  museum: {
    domain: "museum",
    title: "Musée",
    eyebrow: "Collections et patrimoine",
    description:
      "Gérez collections, objets, archives, médias et expositions dans un catalogue traçable.",
    singular: "élément de musée",
    permission: "museum.read",
    createPermission: "museum.update",
    primaryAction: "Ajouter au catalogue",
    categories: ["Collection", "Objet", "Exposition", "Archive", "Média"],
    records: [
      record("mus-01", "Collection Mémoire du fleuve", "42 objets catalogués", "Collection", "Musée partenaire", "published", "Fiches publiques et provenance revues"),
      record("mus-02", "Tambour cérémoniel — objet 184", "Numérisation en cours", "Objet", "Cellule collections", "under_review", "Droits média à confirmer avant publication"),
      record("mus-03", "Exposition Voix et Territoires", "Ouverture simulée en novembre", "Exposition", "Commissariat", "draft", "Parcours guidé en préparation"),
    ],
  },
  parks: {
    domain: "parks",
    title: "Parcs nationaux",
    eyebrow: "Patrimoine naturel",
    description:
      "Structurez espèces, habitats, observations et programmes de conservation documentés.",
    singular: "donnée naturelle",
    permission: "parks.read",
    createPermission: "parks.update",
    primaryAction: "Ajouter une observation",
    categories: ["Espèce", "Habitat", "Observation", "Programme"],
    records: [
      record("prk-01", "Okapi — fiche de référence", "Données de démonstration", "Espèce", "Pôle nature", "approved", "Taxonomie et sources scientifiques renseignées"),
      record("prk-02", "Forêt marécageuse de la Ruki", "Cartographie descriptive", "Habitat", "Parc pilote", "under_review", "Limites géographiques à valider côté API"),
      record("prk-03", "Programme sentinelles locales", "12 observations simulées", "Programme", "Parc pilote", "published", "Suivi trimestriel actif"),
    ],
  },
  explorer: {
    domain: "explorer",
    title: "Explorer",
    eyebrow: "Connaissances reliées",
    description:
      "Préparez les histoires, royaumes, langues et peuples affichés dans l’expérience publique.",
    singular: "sujet Explorer",
    permission: "explorer.read",
    createPermission: "explorer.update",
    primaryAction: "Créer un sujet",
    categories: ["Histoire", "Royaume", "Langue", "Peuple"],
    records: [
      record("exp-01", "Royaume du Kongo", "Nœud documentaire principal", "Royaume", "Équipe histoire", "published", "14 relations vers lieux, personnes et événements"),
      record("exp-02", "Langues du bassin central", "Dossier transversal", "Langue", "Équipe culture", "under_review", "Terminologie en vérification"),
      record("exp-03", "Peuples et traditions du Kasaï", "Structure initiale", "Peuple", "Contributeurs", "draft", "Provenance requise pour trois entrées"),
    ],
  },
  chronology: {
    domain: "chronology",
    title: "Chronologie",
    eyebrow: "Repères historiques",
    description:
      "Vérifiez périodes, événements, personnages, dates et relations dans leur contexte.",
    singular: "repère chronologique",
    permission: "chronology.read",
    createPermission: "chronology.update",
    primaryAction: "Ajouter un événement",
    categories: ["Période", "Événement", "Personnage", "Relation"],
    records: [
      record("chr-01", "Période des royaumes précoloniaux", "Bornes à interprétation prudente", "Période", "Comité historique", "approved", "Les incertitudes sont conservées dans les notes"),
      record("chr-02", "30 juin 1960 — Indépendance", "Repère documenté", "Événement", "Équipe histoire", "published", "Relié à 8 personnes et 4 lieux"),
      record("chr-03", "Relations commerciales atlantiques", "Datation multi-sources", "Relation", "Recherche", "under_review", "Contradiction entre deux sources signalée"),
    ],
  },
  expeditions: {
    domain: "expeditions",
    title: "Expéditions",
    eyebrow: "Parcours pédagogiques",
    description:
      "Composez activités, fragments, quiz et étapes sans fabriquer de progression utilisateur globale.",
    singular: "expédition",
    permission: "expeditions.read",
    createPermission: "expeditions.update",
    primaryAction: "Créer une expédition",
    categories: ["Expédition", "Activité", "Fragment", "Quiz"],
    records: [
      record("edx-01", "Sur les traces du fleuve", "6 étapes · 18 fragments", "Expédition", "Équipe pédagogique", "published", "Parcours public complet"),
      record("edx-02", "Quiz des royaumes", "12 questions", "Quiz", "Équipe histoire", "under_review", "Trois explications à simplifier"),
      record("edx-03", "Fragment — Carte ancienne", "Récompense documentaire", "Fragment", "Musée partenaire", "draft", "Média temporaire uniquement"),
    ],
  },
  communities: {
    domain: "communities",
    title: "Communautés",
    eyebrow: "Discussions et contributions",
    description:
      "Distinguez opinions, discussions, propositions documentaires et contenus officiellement validés.",
    singular: "contribution",
    permission: "communities.read",
    createPermission: "communities.moderate",
    primaryAction: "Examiner les contributions",
    categories: ["Discussion", "Proposition", "Signalement", "Pièce jointe"],
    records: [
      record("com-01", "Souvenir autour du marché ancien", "Discussion de communauté", "Discussion", "Communauté Kinshasa", "published", "Opinion utilisateur clairement identifiée"),
      record("com-02", "Proposition de correction d’une date", "Deux sources jointes", "Proposition", "Utilisateur vérifié", "submitted", "Ne deviendra officielle qu’après validation"),
      record("com-03", "Photographie sans contexte", "Signalée par deux membres", "Signalement", "Modération", "pending", "Origine du média à vérifier"),
    ],
  },
  moderation: {
    domain: "moderation",
    title: "Modération",
    eyebrow: "Sécurité des communautés",
    description:
      "Analysez le contenu, l’auteur, le contexte et l’historique avant toute décision sensible.",
    singular: "signalement",
    permission: "moderation.read",
    createPermission: "moderation.decide",
    primaryAction: "Traiter la file",
    categories: ["Contenu", "Commentaire", "Média", "Compte"],
    records: [
      record("mod-01", "Commentaire hors sujet répété", "3 signalements", "Commentaire", "Équipe modération", "pending", "Contexte de discussion disponible"),
      record("mod-02", "Image à provenance incertaine", "Signalement automatique simulé", "Média", "Équipe modération", "under_review", "Décision nécessitant une confirmation"),
      record("mod-03", "Publication corrigée par l’auteur", "Historique conservé", "Contenu", "Équipe modération", "approved", "Aucune autre action requise"),
    ],
  },
  notifications: {
    domain: "notifications",
    title: "Notifications",
    eyebrow: "Centre d’activité",
    description:
      "Retrouvez les décisions, assignations et alertes utiles à l’espace de travail actif.",
    singular: "notification",
    permission: "notifications.read",
    primaryAction: "Tout marquer comme lu",
    categories: ["Validation", "Assignation", "Système", "Mention"],
    records: [
      record("not-01", "Article prêt pour publication", "Il y a 12 minutes", "Validation", "Circuit des articles", "pending", "Masques et transmission des savoirs"),
      record("not-02", "Vérification assignée", "Hier", "Assignation", "Cellule vérification", "pending", "Dossier de Kabeya Nsimba"),
      record("not-03", "Espace de travail Musée mis à jour", "28 septembre", "Système", "HERITIA Admin", "approved", "Notification déjà consultée"),
    ],
  },
  audit: {
    domain: "audit",
    title: "Journal d’audit",
    eyebrow: "Traçabilité",
    description:
      "Consultez les actions simulées par acteur, ressource, espace de travail et horodatage.",
    singular: "événement d’audit",
    permission: "audit.read",
    primaryAction: "Exporter la vue",
    categories: ["Publication", "Accès", "Vérification", "Configuration"],
    records: [
      record("aud-01", "ARTICLE_APPROUVÉ", "ressource : art-02", "Publication", "Sarah Mbala", "approved", "espace : plateforme HERITIA · métadonnées simulées"),
      record("aud-02", "CONTEXTE_ACTIF_MODIFIÉ", "ressource : museum-kinshasa", "Accès", "Amina Kalala", "published", "Changement de contexte autorisé"),
      record("aud-03", "VÉRIFICATION_OUVERTE", "ressource : ver-01", "Vérification", "Amina Kalala", "under_review", "Aucun document privé inclus dans le journal"),
    ],
  },
  settings: {
    domain: "settings",
    title: "Paramètres",
    eyebrow: "Configuration de l’espace de travail",
    description:
      "Gérez les préférences locales et les informations non sensibles du contexte actif.",
    singular: "paramètre",
    permission: "settings.read",
    createPermission: "settings.update",
    primaryAction: "Enregistrer les paramètres",
    categories: ["Profil", "Notifications", "Affichage", "Sécurité"],
    records: [
      record("set-01", "Informations de l’espace de travail", "Nom et description", "Profil", "Administration", "verified", "Les identifiants techniques restent inchangés"),
      record("set-02", "Préférences de notifications", "Résumé quotidien", "Notifications", "Amina Kalala", "approved", "Préférence locale de démonstration"),
      record("set-03", "Politique de session", "Définie par le futur serveur", "Sécurité", "HERITIA", "blocked", "Consultation uniquement dans cette phase"),
    ],
  },
};
