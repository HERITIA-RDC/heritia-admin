import type {
  Player,
  ProgressionEstimate,
} from "@/features/players/types";
import { playerMocks } from "@/mocks/players.mock";
import { storageService } from "@/services/storage/storage.service";

const STORAGE_KEY = "players:v1";

function readAll() {
  return storageService.read<readonly Player[]>(STORAGE_KEY)
    ?? playerMocks;
}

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
    const players = readAll();
    return workspaceId
      ? players.filter((item) => item.workspaceId === workspaceId)
      : players;
  },

  get(id: string) {
    return readAll().find((item) => item.id === id) ?? null;
  },
};
