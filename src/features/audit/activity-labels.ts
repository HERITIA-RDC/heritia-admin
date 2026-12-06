const actionTokens: Record<string, string> = {
  ACTIVITY: "ACTIVITÉ",
  ADMIN: "ADMINISTRATEUR",
  APPROVED: "APPROUVÉ",
  ARCHIVED: "ARCHIVÉ",
  ASSIGNMENT: "MISSION",
  CHANGED: "MODIFIÉ",
  CONTENT: "CONTENU",
  CREATED: "CRÉÉ",
  EXPEDITION: "EXPÉDITION",
  INTERNAL: "INTERNE",
  INVITED: "INVITÉ",
  MESSAGE: "MESSAGE",
  NOT: "NON",
  OPENED: "OUVERT",
  PUBLISHED: "PUBLIÉ",
  REJECTED: "REJETÉ",
  REQUEST: "DEMANDE",
  REQUESTED: "DEMANDÉ",
  RESTORED: "RESTAURÉ",
  REVISION: "RÉVISION",
  SENT: "ENVOYÉ",
  STATUS: "STATUT",
  SUBMITTED: "SOUMIS",
  UNDER: "EN",
  UPDATE: "MODIFICATION",
  UPDATED: "MODIFIÉ",
  USER: "UTILISATEUR",
  VERIFICATION: "VÉRIFICATION",
  REVIEW: "EXAMEN",
};

const resourceLabels: Record<string, string> = {
  assignment: "mission",
  contribution: "contribution",
  expedition: "expédition",
  "internal-admin": "administrateur interne",
  message: "message",
  user: "utilisateur",
  "user-update-request": "demande de modification utilisateur",
  workspace: "espace",
};

const metadataLabels: Record<string, string> = {
  comment: "commentaire",
  decision: "décision",
  field: "champ",
  justification: "justification",
  proposedValue: "valeur proposée",
  role: "rôle",
  scope: "périmètre",
  sourceName: "nom de la source",
  sourceType: "type de source",
  status: "statut",
};

const metadataValues: Record<string, string> = {
  ACTIVE: "ACTIF",
  APPROVED: "APPROUVÉ",
  ARCHIVED: "ARCHIVÉ",
  ASSIGNED: "ATTRIBUÉ",
  BLOCKED: "BLOQUÉ",
  COMPLETED: "TERMINÉ",
  DRAFT: "BROUILLON",
  IN_PROGRESS: "EN COURS",
  PENDING: "EN ATTENTE",
  PUBLISHED: "PUBLIÉ",
  REJECTED: "REJETÉ",
  REVISION_REQUIRED: "RÉVISION DEMANDÉE",
  SUBMITTED: "SOUMIS",
  UNDER_REVIEW: "EN EXAMEN",
  VERIFIED: "VÉRIFIÉ",
};

export function getActivityActionLabel(action: string) {
  return action
    .split("_")
    .map((token) => actionTokens[token] ?? token)
    .join(" ");
}

export function getActivityResourceLabel(resourceType: string) {
  return resourceLabels[resourceType] ?? resourceType.replaceAll("-", " ");
}

export function formatActivityMetadata(metadata: Record<string, unknown>) {
  return Object.entries(metadata)
    .map(([key, value]) => {
      const label = metadataLabels[key] ?? key;
      const normalizedValue = String(value);
      return `${label} : ${metadataValues[normalizedValue] ?? normalizedValue}`;
    })
    .join(" · ");
}
