import type { Community } from "@/features/communities/types";

export const communityMocks: readonly Community[] = [
  {
    id: "community-memory-kinshasa",
    name: "Kinshasa Memory Community",
    description: "Story collection, urban exploration, and intergenerational transmission.",
    adminIds: ["demo-community-admin"],
    memberCount: 184,
    activeMemberCount: 76,
    contributionCount: 38,
    reportCount: 3,
    expeditionCount: 4,
    weeklyActivity: 68,
    challenges: [
      { id: "challenge-oral-history", title: "One voice, one memory", description: "Document a family story with its context.", audience: "All members", status: "ACTIVE", progress: 64 },
      { id: "challenge-city-map", title: "Map places of memory", description: "Propose places to document.", audience: "Story collectors", status: "DRAFT", progress: 18 },
    ],
  },
  {
    id: "community-kivu-explorers",
    name: "Kivu Cultural Explorers",
    description: "Community expeditions, natural heritage, and local stories.",
    adminIds: [],
    memberCount: 126,
    activeMemberCount: 49,
    contributionCount: 27,
    reportCount: 1,
    expeditionCount: 7,
    weeklyActivity: 54,
    challenges: [
      { id: "challenge-kivu-passport", title: "Kivu Passport", description: "Complete five cultural steps.", audience: "Verified members", status: "ACTIVE", progress: 47 },
    ],
  },
];
