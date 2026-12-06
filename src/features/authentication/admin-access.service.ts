import { apiRequest } from "@/services/api/api-client";
import type { AdminAccessType } from "./admin-access-catalog";
import type { DocumentReviewStatus } from "./document-requirements";

export type ApplicationStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "REVISION_REQUIRED"
  | "APPROVED"
  | "REJECTED"
  | "SUSPENDED"
  | "ACTIVE";

export interface AccessApplicationSummary {
  id: string;
  kind: "INSTITUTION" | "PROFESSIONAL";
  accessType: AdminAccessType;
  applicantName: string;
  organizationName?: string;
  administrativeIdentifier: string;
  status: ApplicationStatus;
  submittedAt: string;
  updatedAt: string;
  approvals: readonly {
    reviewerId: string;
    reviewerName: string;
    decidedAt: string;
  }[];
  requiredApprovals: number;
  documentCount: number;
  documents?: readonly AccessApplicationDocument[];
  reviewNote?: string;
  applicantEmail?: string;
  phone?: string;
  city?: string;
  country?: string;
  address?: string;
  specialization?: string;
  currentRole?: string;
  decisionHistory?: readonly {
    type: string;
    note?: string;
    reviewerName: string;
    decidedAt: string;
  }[];
}

export interface AccessApplicationDocument {
  id: string;
  requirementId: string;
  name: string;
  description?: string;
  required: boolean;
  fileName?: string;
  mimeType?: string;
  size?: number;
  status: DocumentReviewStatus;
  downloadUrl?: string;
  reviewNote?: string;
}

export interface CurrentApplication extends AccessApplicationSummary {
  documents: readonly AccessApplicationDocument[];
}

export interface ApplicantNotification {
  id: string;
  action: string;
  detail: string;
  read: boolean;
  createdAt: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface InstitutionSearchResult {
  id: string;
  name: string;
  type: string;
  city?: string;
  country?: string;
  status: "VERIFIED";
}

function appendText(form: FormData, name: string, value: FormDataEntryValue | undefined) {
  if (typeof value === "string" && value.trim()) {
    const preserveWhitespace = name === "password" || name === "confirmPassword";
    form.append(name, preserveWhitespace ? value : value.trim());
  }
}

export const adminAccessService = {
  searchInstitutions(query: string): Promise<readonly InstitutionSearchResult[]> {
    const normalized = query.trim();
    if (normalized.length < 2) return Promise.resolve([]);
    return apiRequest<readonly InstitutionSearchResult[]>(
      `/admin-access/institutions?query=${encodeURIComponent(normalized)}`,
    );
  },

  submitApplication(
    kind: "institution" | "professional",
    values: FormData,
  ): Promise<AccessApplicationSummary> {
    const payload = new FormData();
    values.forEach((value, key) => {
      if (value instanceof File) {
        payload.append(key, value, value.name);
        return;
      }
      appendText(payload, key, value);
    });

    return apiRequest<AccessApplicationSummary>(
      `/admin-access/registrations/${kind}`,
      {
        method: "POST",
        formData: payload,
      },
    );
  },

  getCurrentApplication(): Promise<CurrentApplication> {
    return apiRequest<CurrentApplication>("/admin-access/me/application");
  },

  listApplicantNotifications(): Promise<readonly ApplicantNotification[]> {
    return apiRequest<readonly ApplicantNotification[]>("/admin-access/me/notifications");
  },

  markApplicantNotificationRead(id: string): Promise<ApplicantNotification> {
    return apiRequest<ApplicantNotification>(`/admin-access/me/notifications/${id}`, {
      method: "PATCH",
    });
  },

  replaceDocument(documentId: string, file: File): Promise<AccessApplicationDocument> {
    const formData = new FormData();
    formData.append("file", file, file.name);
    return apiRequest<AccessApplicationDocument>(
      `/admin-access/me/application/documents/${documentId}/replacement`,
      { method: "POST", formData },
    );
  },

  listApplications(): Promise<readonly AccessApplicationSummary[]> {
    return apiRequest<readonly AccessApplicationSummary[]>(
      "/admin-access/applications",
    );
  },

  getApplication(applicationId: string): Promise<CurrentApplication> {
    return apiRequest<CurrentApplication>(
      `/admin-access/applications/${applicationId}`,
    );
  },

  reviewDocument(
    applicationId: string,
    documentId: string,
    decision: "APPROVE" | "REQUEST_REPLACEMENT" | "REJECT",
    note?: string,
  ): Promise<AccessApplicationDocument> {
    return apiRequest<AccessApplicationDocument>(
      `/admin-access/applications/${applicationId}/documents/${documentId}/decisions`,
      {
        method: "POST",
        body: {
          decision,
          note: note?.trim() || undefined,
        },
      },
    );
  },

  reviewApplication(
    applicationId: string,
    decision: "APPROVE" | "REQUEST_REVISION" | "REJECT" | "SUSPEND",
    note: string,
  ): Promise<AccessApplicationSummary> {
    return apiRequest<AccessApplicationSummary>(
      `/admin-access/applications/${applicationId}/decisions`,
      {
        method: "POST",
        body: {
          decision,
          note: note.trim() || undefined,
        },
      },
    );
  },

  changePassword(input: ChangePasswordInput): Promise<void> {
    return apiRequest<void>("/auth/change-password", {
      method: "POST",
      body: input,
    });
  },

  forgotPassword(identifier: string): Promise<void> {
    return apiRequest<void>("/auth/forgot-password", {
      method: "POST",
      body: {
        identifier: identifier.trim().toLocaleLowerCase("fr"),
        email: identifier.includes("@") ? identifier.trim() : undefined,
      },
    });
  },

  resetPassword(
    token: string,
    newPassword: string,
    confirmPassword: string,
  ): Promise<void> {
    return apiRequest<void>("/auth/reset-password", {
      method: "POST",
      body: {
        token,
        newPassword,
        confirmPassword,
      },
    });
  },
};
