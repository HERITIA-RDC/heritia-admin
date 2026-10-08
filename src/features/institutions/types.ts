export type InstitutionType = "SCHOOL" | "UNIVERSITY" | "MUSEUM" | "NATIONAL_PARK";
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
  publicEmail: string;
  phone: string;
  website: string;
  status: InstitutionStatus;
  members: number;
  contributions: number;
  admins: number;
  legalDocuments: readonly {
    id: string;
    name: string;
    status: string;
  }[];
}
