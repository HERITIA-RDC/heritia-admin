import {
  apiRequest,
  resolveApiAssetPath,
} from "@/services/api/api-client";

const acceptedTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const MAX_PROFILE_IMAGE_SIZE = 5 * 1024 * 1024;

export function validateProfileImage(file: File): void {
  if (!acceptedTypes.has(file.type)) {
    throw new Error("Format non pris en charge : JPG, PNG ou WebP attendu.");
  }
  if (file.size === 0 || file.size > MAX_PROFILE_IMAGE_SIZE) {
    throw new Error("L'image est vide ou dépasse la taille maximale de 5 Mo.");
  }
}

export async function uploadProfileImage(file: File): Promise<string> {
  validateProfileImage(file);
  const uploaded = await apiRequest<{ path: string }>("/admin/media", {
    method: "POST",
    rawBody: file,
    confirmationHandled: true,
  });
  return resolveApiAssetPath(uploaded.path);
}
