export type UserProfileType =
  | "HERITIA_ADMIN"
  | "INSTITUTION_ADMIN"
  | "COMMUNITY_ADMIN"
  | "EXPERT"
  | "TEACHER"
  | "STUDENT"
  | "PUPIL";

export type UserAccountStatus =
  | "ACTIVE"
  | "PENDING_VERIFICATION"
  | "VERIFIED"
  | "REVISION_REQUIRED"
  | "SUSPENDED";

export interface AdminUserRecord {
  id: string;
  name: string;
  emailPublic?: string;
  profileType: UserProfileType;
  role: string;
  institution: string;
  workspaceId: string;
  workspaceName: string;
  status: UserAccountStatus;
  verification: "PENDING" | "VERIFIED" | "REJECTED";
  joinedAt: string;
  lastActiveAt: string;
  publicSummary: string;
  teacherScope?: string;
  studentGroups?: readonly string[];
  privateDocuments: readonly {
    id: string;
    name: string;
    status: string;
  }[];
}
