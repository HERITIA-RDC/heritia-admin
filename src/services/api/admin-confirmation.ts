export interface AdminConfirmation {
  title: string;
  description: string;
  confirmLabel: string;
  variant?: "default" | "destructive";
}

type ConfirmationHandler = (confirmation: AdminConfirmation) => Promise<boolean>;
let handler: ConfirmationHandler | null = null;

export function registerAdminConfirmation(next: ConfirmationHandler): () => void {
  handler = next;
  return () => {
    if (handler === next) handler = null;
  };
}

export function requestAdminConfirmation(details: AdminConfirmation): Promise<boolean> {
  return handler ? handler(details) : Promise.resolve(false);
}

const resourceNames: Readonly<Record<string, string>> = {
  contributions: "contribution",
  expeditions: "expédition",
  institutions: "institution",
  communities: "communauté",
  users: "compte",
  articles: "article",
  museum: "contenu du musée",
  parks: "contenu du parc",
  explorer: "contenu Explorer",
  chronology: "contenu de chronologie",
  notifications: "notification",
  messages: "message",
};

const transitionLabels: Readonly<Record<string, { verb: string; result: string; destructive?: boolean }>> = {
  submit: { verb: "Soumettre", result: "entrera dans le circuit de validation" },
  "start-review": { verb: "Commencer l’examen", result: "passera en cours de révision" },
  approve: { verb: "Approuver", result: "sera approuvé" },
  reject: { verb: "Rejeter", result: "sera rejeté", destructive: true },
  "request-revision": { verb: "Demander une révision", result: "sera renvoyé pour correction" },
  publish: { verb: "Publier", result: "deviendra visible publiquement" },
  unpublish: { verb: "Dépublier", result: "ne sera plus visible publiquement", destructive: true },
  archive: { verb: "Archiver", result: "quittera les contenus actifs", destructive: true },
  restore: { verb: "Restaurer", result: "retrouvera son statut précédent" },
};

export function describeAdminMutation(path: string, method: string): AdminConfirmation {
  const segments = path.split("?")[0].split("/").filter(Boolean);
  const resource = resourceNames[segments[1] ?? ""] ?? "élément";
  const action = segments.at(-1) ?? "";
  const transition = transitionLabels[action];
  if (transition) {
    return {
      title: `${transition.verb} — ${resource} ?`,
      description: `L’élément ${transition.result}.`,
      confirmLabel: transition.verb,
      variant: transition.destructive ? "destructive" : "default",
    };
  }
  if (method === "DELETE") {
    return {
      title: "Confirmer la suppression ?",
      description: "Cette suppression peut être définitive. Vérifiez l’élément avant de continuer.",
      confirmLabel: "Supprimer",
      variant: "destructive",
    };
  }
  if (method === "POST" && segments.length === 2) {
    return {
      title: `Créer — ${resource} ?`,
      description: "Le brouillon sera enregistré dans HERITIA après votre confirmation.",
      confirmLabel: "Créer",
    };
  }
  return {
    title: "Confirmer cette action ?",
    description: "La modification sera enregistrée dans HERITIA après votre confirmation.",
    confirmLabel: "Confirmer",
  };
}
