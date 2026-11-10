import type {
  Player,
  ProgressionEstimate,
} from "@/features/players/types";
import { apiRequest } from "@/services/api/api-client";
import { emitDataEvent } from "@/services/api/cache";

interface PaginatedPlayers {
  items: readonly Player[];
}

const EVENT_NAME = "heritia:players-updated";
let cache: readonly Player[] = [];

/**
 * Estimation locale explicable. Elle ne constitue ni une IA ni une prédiction scientifique.
 */
export function estimatePlayerProgression(player: Player): ProgressionEstimate {
  const achievementProgress = player.achievements.length
    ? player.achievements.reduce((sum, item) => sum + item.progress, 0)
      / player.achievements.length
    : 0;
  const weighted = (
    player.levelProgress * 0.45
    + player.quizAverage * 0.25
    + Math.min(player.expeditionsCompleted * 6, 100) * 0.2
    + achievementProgress * 0.1
  );
  const percentage = Math.round(Math.min(100, weighted));
  const activitiesToNextLevel = Math.max(
    1,
    Math.ceil((100 - player.levelProgress) / 10),
  );
  return {
    percentage,
    activitiesToNextLevel,
    explanation: "Estimation locale fondée sur la progression du niveau, les résultats aux quiz, les expéditions et les réussites existantes.",
  };
}

export const playerService = {
  list(workspaceId?: string) {
    return workspaceId
      ? cache.filter((item) => item.workspaceId === workspaceId)
      : cache;
  },

  get(id: string) {
    return cache.find((item) => item.id === id) ?? null;
  },

  async refresh(workspaceId?: string): Promise<readonly Player[]> {
    const query = new URLSearchParams({ pageSize: "100" });
    if (workspaceId) query.set("workspaceId", workspaceId);
    const result = await apiRequest<PaginatedPlayers>(`/admin/players?${query}`);
    cache = result.items;
    emitDataEvent(EVENT_NAME);
    return cache;
  },
};
