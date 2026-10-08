export interface CommunityChallenge {
  id: string;
  title: string;
  description: string;
  audience: string;
  status: "DRAFT" | "ACTIVE" | "COMPLETED";
  progress: number;
}

export interface Community {
  id: string;
  name: string;
  description: string;
  adminIds: readonly string[];
  memberCount: number;
  activeMemberCount: number;
  contributionCount: number;
  reportCount: number;
  expeditionCount: number;
  weeklyActivity: number;
  challenges: readonly CommunityChallenge[];
}
