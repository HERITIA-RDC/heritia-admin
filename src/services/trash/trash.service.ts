import { apiRequest } from "@/services/api/api-client";

export interface TrashItem {
  id: string;
  itemType: "weekly-treasure" | "contribution" | "admin-record";
  sourceId: string;
  label: string;
  workspaceId: string;
  workspaceName: string;
  deletedById: string;
  deletedByName: string;
  deletedAt: string;
  originalDomain?: string;
}

interface TrashPage { items: TrashItem[] }

export const trashService = {
  async list(workspaceId?: string): Promise<TrashItem[]> {
    const query = workspaceId ? `?workspaceId=${encodeURIComponent(workspaceId)}` : "";
    return (await apiRequest<TrashPage>(`/admin/trash${query}`)).items;
  },

  restore(ids: string[]): Promise<{ restored: number }> {
    return apiRequest("/admin/trash/restore", {
      method: "POST",
      body: { ids },
      confirmationHandled: true,
    });
  },

  destroy(ids: string[]): Promise<{ deleted: number }> {
    return apiRequest("/admin/trash", {
      method: "DELETE",
      body: { ids },
      confirmationHandled: true,
    });
  },

  empty(workspaceId?: string): Promise<{ deleted: number }> {
    return apiRequest("/admin/trash/all", {
      method: "DELETE",
      body: workspaceId ? { workspaceId } : {},
      confirmationHandled: true,
    });
  },
};
