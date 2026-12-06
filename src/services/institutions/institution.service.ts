import type {
  InstitutionRecord,
  InstitutionStatus,
} from "@/features/institutions/types";
import { institutionMocks } from "@/mocks/institutions.mock";
import { activityService } from "@/services/activity/activity.service";
import { storageService } from "@/services/storage/storage.service";

const STORAGE_KEY = "institutions:v1";

function readAll() {
  return storageService.read<readonly InstitutionRecord[]>(STORAGE_KEY)
    ?? institutionMocks;
}

function writeAll(items: readonly InstitutionRecord[]) {
  storageService.write(STORAGE_KEY, items);
  window.dispatchEvent(new CustomEvent("heritia:institutions-updated"));
}

export const institutionService = {
  list() {
    return readAll();
  },

  updateStatus(input: {
    id: string;
    status: InstitutionStatus;
    actorId: string;
    actorName: string;
    workspaceId: string;
    workspaceName: string;
    justification: string;
  }) {
    let updated: InstitutionRecord | null = null;
    writeAll(readAll().map((item) => {
      if (item.id !== input.id) return item;
      updated = { ...item, status: input.status };
      return updated;
    }));
    if (updated) {
      const institution = updated as InstitutionRecord;
      activityService.record({
        actorId: input.actorId,
        actorName: input.actorName,
        action: "INSTITUTION_STATUS_CHANGED",
        resourceType: "institution",
        resourceId: institution.id,
        resourceLabel: institution.name,
        workspaceId: input.workspaceId,
        workspaceName: input.workspaceName,
        metadata: {
          status: input.status,
          justification: input.justification,
        },
      });
    }
    return updated;
  },
};
