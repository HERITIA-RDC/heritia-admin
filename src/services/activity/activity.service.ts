import type { ActivityEvent } from "@/features/governance/types";
import { activityMocks } from "@/mocks/governance.mock";
import { storageService } from "@/services/storage/storage.service";

const STORAGE_KEY = "activity:v1";

function readAll() {
  return storageService.read<readonly ActivityEvent[]>(STORAGE_KEY)
    ?? activityMocks;
}

function writeAll(items: readonly ActivityEvent[]) {
  storageService.write(STORAGE_KEY, items);
  window.dispatchEvent(new CustomEvent("heritia:activity-updated"));
}

export const activityService = {
  list(workspaceIds?: readonly string[]) {
    const items = readAll();
    return [...(workspaceIds
      ? items.filter((item) => workspaceIds.includes(item.workspaceId))
      : items)]
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  },

  record(
    input: Omit<ActivityEvent, "id" | "timestamp">
      & { timestamp?: string },
  ) {
    const event: ActivityEvent = {
      ...input,
      id: `activity-${crypto.randomUUID()}`,
      timestamp: input.timestamp ?? new Date().toISOString(),
    };
    writeAll([event, ...readAll()]);
    return event;
  },
};
