import { apiRequest, requireApiActor } from "@/services/api/api-client";

export interface WeeklyTreasureDraft {
  title: string;
  description: string;
  story: string;
  imageUrl: string;
  sourceDate: string;
  sourcePlace: string;
  sourceReference: string;
  linkedArticleSlug?: string | null;
}

export interface WeeklyTreasure extends WeeklyTreasureDraft {
  id: string;
  slug: string;
  authorId: string;
  authorName: string;
  workspaceId: string;
  workspaceName: string;
  weekStart: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  publishedAt: string | null;
  version: number;
  createdAt: string;
  updatedAt: string;
}

interface Page<T> {
  items: T[];
}

export const weeklyTreasureService = {
  async list(workspaceId?: string): Promise<WeeklyTreasure[]> {
    const query = workspaceId ? `?workspaceId=${encodeURIComponent(workspaceId)}` : "";
    const page = await apiRequest<Page<WeeklyTreasure>>(`/admin/weekly-treasures${query}`);
    return page.items;
  },

  create(draft: WeeklyTreasureDraft): Promise<WeeklyTreasure> {
    return apiRequest("/admin/weekly-treasures", {
      method: "POST",
      body: { data: draft, actor: requireApiActor() },
      confirmationHandled: true,
    });
  },

  update(item: WeeklyTreasure, draft: WeeklyTreasureDraft): Promise<WeeklyTreasure> {
    return apiRequest(`/admin/weekly-treasures/${item.id}`, {
      method: "PATCH",
      body: { data: draft, version: item.version },
      confirmationHandled: true,
    });
  },

  publish(item: WeeklyTreasure): Promise<WeeklyTreasure> {
    return apiRequest(`/admin/weekly-treasures/${item.id}/publish`, {
      method: "POST",
      body: { version: item.version },
      confirmationHandled: true,
    });
  },

  archive(item: WeeklyTreasure): Promise<WeeklyTreasure> {
    return apiRequest(`/admin/weekly-treasures/${item.id}/archive`, {
      method: "POST",
      body: { version: item.version },
      confirmationHandled: true,
    });
  },

  republish(item: WeeklyTreasure): Promise<WeeklyTreasure> {
    return apiRequest(`/admin/weekly-treasures/${item.id}/republish`, {
      method: "POST",
      body: { version: item.version },
      confirmationHandled: true,
    });
  },

  moveToTrash(item: WeeklyTreasure): Promise<{ trashed: true; trashId: string }> {
    return apiRequest(`/admin/weekly-treasures/${item.id}`, {
      method: "DELETE",
      body: { version: item.version },
      confirmationHandled: true,
    });
  },
};
