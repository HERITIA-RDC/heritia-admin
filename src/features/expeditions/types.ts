import type { ContentProvenance, OfficialPublication } from "@/features/content-governance/types";
import type { ContentWorkflowStatus } from "@/shared/types";

export type ExpeditionDifficulty = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
export type ExpeditionMode = "REMOTE" | "PHYSICAL" | "HYBRID";
export type ExpeditionLifecycle = "UPCOMING" | "IN_PROGRESS" | "COMPLETED";

export interface ExpeditionPrerequisites {
  minimumLevel?: number;
  previousExpedition?: string;
  requiredQuiz?: string;
  passportRequirement?: string;
  ageRange?: string;
  institutionMembership?: boolean;
  requiredBadge?: string;
  requiredKnowledge?: string;
}

export interface ExpeditionReward {
  points: number;
  badge?: string;
  title?: string;
  passportStamp?: string;
  progression: number;
  unlock?: string;
}

export interface ExpeditionStep {
  id: string;
  kind?: "orientation" | "reading" | "exploration" | "reflection";
  title: string;
  description: string;
  location?: string;
  content: string;
  task: string;
  quiz?: string;
  media?: string;
  checkpoint: string;
  latitude?: number;
  longitude?: number;
  mapResourceId?: string;
  placeId?: string;
  reward?: string;
  unlockCondition?: string;
  attachments?: readonly ExpeditionAttachment[];
}

export interface ExpeditionAttachment {
  id: string;
  kind: "BOOK" | "VIDEO" | "LINK" | "IMAGE";
  title: string;
  url: string;
}

export interface ExpeditionParticipant {
  id: string;
  name: string;
  status: "REGISTERED" | "STARTED" | "COMPLETED";
  progress: number;
  checkpoints: number;
  quizAverage: number;
  rewards: readonly string[];
}

export interface Expedition {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  coverName: string;
  coverImages?: readonly string[];
  organizer: string;
  category: string;
  type: string;
  difficulty: ExpeditionDifficulty;
  estimatedDuration: string;
  startDate: string;
  endDate: string;
  registrationStart: string;
  registrationEnd: string;
  location: string;
  mode: ExpeditionMode;
  lifecycle: ExpeditionLifecycle;
  participantLimit: number;
  audience: string;
  prerequisites: ExpeditionPrerequisites;
  steps: readonly ExpeditionStep[];
  reward: ExpeditionReward;
  provenance: ContentProvenance;
  status: ContentWorkflowStatus;
  officialPublication?: OfficialPublication;
  version?: number;
  archivedFromStatus?: ContentWorkflowStatus;
  participants: readonly ExpeditionParticipant[];
  createdAt: string;
  updatedAt: string;
}

export interface ExpeditionDraftInput {
  title: string;
  subtitle: string;
  description: string;
  coverName: string;
  coverImages?: readonly string[];
  category: string;
  type: string;
  difficulty: ExpeditionDifficulty;
  estimatedDuration: string;
  startDate: string;
  endDate: string;
  registrationStart: string;
  registrationEnd: string;
  location: string;
  mode: ExpeditionMode;
  participantLimit: number;
  audience: string;
  prerequisites: ExpeditionPrerequisites;
  steps: readonly ExpeditionStep[];
  reward: ExpeditionReward;
}
