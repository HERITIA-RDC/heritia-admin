import { apiRequest } from "@/services/api/api-client";

interface PublishedExpedition {
  id: string;
  title: string;
  reward: { badge?: string; title?: string; passportStamp?: string };
}

interface PublishedContribution {
  id: string;
  title: string;
  slug: string;
  type: string;
}

interface Page<T> {
  items: T[];
}

export interface ExpeditionCatalog {
  expeditions: Array<{ id: string; title: string }>;
  badges: string[];
  titles: string[];
  passportStamps: string[];
  knowledge: Array<{ id: string; title: string; url: string }>;
  unavailable: boolean;
}

const articleTypes = new Set([
  "ARTICLE", "STORY", "RESEARCH", "EDUCATIONAL_RESOURCE", "MULTIMEDIA_REPORT",
]);

export async function loadExpeditionCatalog(): Promise<ExpeditionCatalog> {
  const [expeditions, contributions] = await Promise.allSettled([
    apiRequest<Page<PublishedExpedition>>("/content/expeditions"),
    apiRequest<Page<PublishedContribution>>("/content/contributions?pageSize=100"),
  ]);
  const published = expeditions.status === "fulfilled" ? expeditions.value.items : [];
  const articles = contributions.status === "fulfilled" ? contributions.value.items : [];
  const webBase = String(import.meta.env.VITE_HERITIA_WEB_URL ?? "http://localhost:5174");
  return {
    expeditions: published.map(({ id, title }) => ({ id, title })),
    badges: [...new Set(published.flatMap(({ reward }) => reward.badge ? [reward.badge] : []))],
    titles: [...new Set(published.flatMap(({ reward }) => reward.title ? [reward.title] : []))],
    passportStamps: [...new Set(published.flatMap(({ reward }) => reward.passportStamp ? [reward.passportStamp] : []))],
    knowledge: articles.filter((item) => articleTypes.has(item.type)).map((item) => ({
      id: item.id,
      title: item.title,
      url: new URL(`/articles/lire/${encodeURIComponent(item.slug)}`, webBase).toString(),
    })),
    unavailable: expeditions.status === "rejected" || contributions.status === "rejected",
  };
}
