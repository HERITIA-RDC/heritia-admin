export type InstitutionType = "SCHOOL" | "UNIVERSITY" | "MUSEUM" | "NATIONAL_PARK" | "COMMUNITY";
export type InstitutionStatus = "PENDING" | "VERIFIED" | "REVISION_REQUIRED" | "SUSPENDED";

export interface InstitutionRecord {
  id: string;
  name: string;
  type: InstitutionType;
  address: string;
  registrationNumber: string;
  postalBox?: string;
  foundedYear: number;
  description: string;
  imageUrl?: string;
  publicEmail: string;
  phone: string;
  website: string;
  status: InstitutionStatus;
  members: number;
  contributions: number;
  admins: number;
  contentCount: number;
  expeditionCount: number;
  lastActivityAt: string;
  legalDocuments: readonly {
    id: string;
    name: string;
    status: string;
  }[];
}
