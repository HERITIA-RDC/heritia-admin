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
const PASSPORT_NUMBER_PATTERN = /^[A-Z]{2}(?!0000)[0-9]{4}-H$/;
let cache: readonly Player[] = [];
let loaded = false;
let error: string | null = null;
let activeScope: string | null = null;
let requestSequence = 0;

function scopeKey(workspaceId?: string): string {
  return workspaceId ?? "*";
}

export function normalizePassportNumber(value: string): string {
  return value.trim().toUpperCase();
}

export function isPassportNumber(value: string): boolean {
  return PASSPORT_NUMBER_PATTERN.test(normalizePassportNumber(value));
}

export function passportIdentity(player: Player): {
  number: string | null;
  issuedAt: string | null;
} {
  return {
    number: player.passportNumber
      ?? player.culturalPassport.passportNumber
      ?? null,
    issuedAt: player.passportIssuedAt
      ?? player.culturalPassport.issuedAt
      ?? null,
  };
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
    if (activeScope !== scopeKey(workspaceId)) return [];
    return workspaceId
      ? cache.filter((item) => item.workspaceId === workspaceId)
      : cache;
  },

  get(id: string) {
    return cache.find((item) => item.id === id) ?? null;
  },

  state(workspaceId?: string) {
    if (activeScope !== scopeKey(workspaceId) || !loaded) {
      return { status: "loading" as const, error: null };
    }
    return error
      ? { status: "error" as const, error }
      : { status: "ready" as const, error: null };
  },

  async searchByPassportNumber(
    input: string,
    workspaceId?: string,
  ): Promise<readonly Player[]> {
    const number = normalizePassportNumber(input);
    if (!PASSPORT_NUMBER_PATTERN.test(number)) {
      throw new Error("Saisissez un numéro de passeport au format XX0001-H.");
    }
    const query = new URLSearchParams({ passportNumber: number });
    if (workspaceId) query.set("workspaceId", workspaceId);
    const result = await apiRequest<PaginatedPlayers>(`/admin/players?${query}`);
    return result.items.filter(
      (player) => passportIdentity(player).number === number,
    );
  },

  async refresh(workspaceId?: string): Promise<readonly Player[]> {
    const scope = scopeKey(workspaceId);
    if (activeScope !== scope) {
      activeScope = scope;
      cache = [];
      loaded = false;
      error = null;
      emitDataEvent(EVENT_NAME);
    }
    const sequence = ++requestSequence;
    const query = new URLSearchParams({ pageSize: "100" });
    if (workspaceId) query.set("workspaceId", workspaceId);
    try {
      const result = await apiRequest<PaginatedPlayers>(`/admin/players?${query}`);
      if (sequence === requestSequence) {
        cache = result.items;
        loaded = true;
        error = null;
        emitDataEvent(EVENT_NAME);
      }
      return result.items;
    } catch (cause) {
      if (sequence === requestSequence) {
        cache = [];
        loaded = true;
        error = cause instanceof Error
          ? cause.message
          : "La liste des joueurs est indisponible.";
        emitDataEvent(EVENT_NAME);
      }
      throw cause;
    }
  },
};
