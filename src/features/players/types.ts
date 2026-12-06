export interface Achievement {
  id: string;
  title: string;
  description: string;
  earnedAt?: string;
  progress: number;
}

export interface PlayerActivityPoint {
  label: string;
  score: number;
}

export interface Player {
  id: string;
  userId: string;
  name: string;
  role: string;
  institution: string;
  workspaceId: string;
  groups: readonly string[];
  level: number;
  levelName: string;
  levelProgress: number;
  culturalPassport: {
    passportNumber?: string | null;
    issuedAt?: string | null;
    stamps: number;
    regionsExplored: number;
    periodsExplored: number;
  };
  passportNumber?: string | null;
  passportIssuedAt?: string | null;
  playerMode?: "EXPLORER" | "PLAYER";
  affiliationStatus?: string;
  badges: readonly string[];
  expeditionsCompleted: number;
  activeExpeditions: number;
  quizAverage: number;
  quizAttempts: number;
  totalScore: number;
  streak: number;
  museumActivities: number;
  communityActivities: number;
  achievements: readonly Achievement[];
  activity: readonly PlayerActivityPoint[];
}

export interface ProgressionEstimate {
  percentage: number;
  activitiesToNextLevel: number;
  explanation: string;
}
