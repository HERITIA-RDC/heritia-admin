import { apiRequest, resolveApiAssetPath } from "@/services/api/api-client";

const acceptedTypes = new Set([
  "image/jpeg", "image/png", "image/webp", "application/pdf", "video/mp4",
]);

export async function uploadExpeditionMedia(file: File): Promise<string> {
  if (!acceptedTypes.has(file.type)) {
    throw new Error("Format non pris en charge : JPG, PNG, WebP, PDF ou MP4 attendu.");
  }
  const limit = file.type.startsWith("image/")
    ? 5 * 1024 * 1024
    : file.type === "application/pdf" ? 15 * 1024 * 1024 : 25 * 1024 * 1024;
  if (file.size === 0 || file.size > limit) {
    throw new Error("Le fichier est vide ou dépasse la taille autorisée.");
  }
  const uploaded = await apiRequest<{ path: string }>("/admin/media", {
    method: "POST",
    rawBody: file,
    confirmationHandled: true,
  });
  return resolveApiAssetPath(uploaded.path);
}
