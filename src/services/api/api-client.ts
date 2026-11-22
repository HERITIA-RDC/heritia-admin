import {
  describeAdminMutation,
  requestAdminConfirmation,
} from "@/services/api/admin-confirmation";

export interface ApiActorContext {
  userId: string;
  name: string;
  role: string;
  workspaceId: string;
  workspaceName: string;
  workspaceType:
    | "HERITIA"
    | "SCHOOL"
    | "UNIVERSITY"
    | "MUSEUM"
    | "NATIONAL_PARK"
    | "COMMUNITY"
    | "EXPERT";
  permissions: readonly string[];
}

interface ApiSuccess<T> {
  success: true;
  data: T;
  message?: string;
}

interface ApiFailure {
  success: false;
  error: {
    code?: string;
    message: string;
    details?: unknown;
    requestId?: string;
  };
}

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details?: unknown;
  readonly requestId?: string;

  constructor(
    message: string,
    code: string,
    status: number,
    details?: unknown,
    requestId?: string,
  ) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.details = details;
    this.requestId = requestId;
  }
}

const apiBaseUrl = (
  import.meta.env.VITE_HERITIA_API_URL as string | undefined
  ?? "/api/v1"
).replace(/\/$/, "");

let currentActor: ApiActorContext | null = null;
let currentAccessToken: string | null = null;
let refreshAccessToken: (() => Promise<string | null>) | null = null;
let pendingRefresh: Promise<string | null> | null = null;

export function configureApiActor(actor: ApiActorContext | null): void {
  currentActor = actor;
}

export function configureApiAccessToken(token: string | null): void {
  currentAccessToken = token;
}

export function configureApiTokenRefresh(
  handler: () => Promise<string | null>,
): void {
  refreshAccessToken = handler;
}

export function requireApiActor(): ApiActorContext {
  if (!currentActor) {
    throw new ApiError(
      "Aucun contexte métier actif n'est disponible.",
      "ACTOR_CONTEXT_MISSING",
      400,
    );
  }
  return currentActor;
}

export function adminRealtimeUrl(): string {
  return `${apiBaseUrl}/admin/events`;
}

export function resolveApiAssetPath(path: string): string {
  return new URL(path, new URL(apiBaseUrl, window.location.origin)).toString();
}

export async function apiRequest<T>(
  path: string,
  options: Omit<RequestInit, "body"> & {
    body?: unknown;
    rawBody?: Blob;
    formData?: FormData;
    confirmationHandled?: boolean;
  } = {},
): Promise<T> {
  const {
    body,
    rawBody,
    formData,
    confirmationHandled,
    ...requestOptions
  } = options;
  const method = (requestOptions.method ?? "GET").toUpperCase();
  if (!confirmationHandled && path.startsWith("/admin/") && !["GET", "HEAD", "OPTIONS"].includes(method)) {
    const confirmed = await requestAdminConfirmation(describeAdminMutation(path, method));
    if (!confirmed) {
      throw new ApiError("Action annulée.", "ACTION_CANCELLED", 0);
    }
  }
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), rawBody ? 60_000 : 15_000);

  try {
    const send = async (token: string | null): Promise<T> => {
      const response = await fetch(`${apiBaseUrl}${path}`, {
        ...requestOptions,
        credentials: "include",
        body: formData
          ?? rawBody
          ?? (body === undefined ? undefined : JSON.stringify(body)),
        headers: {
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(formData
            ? {}
            : rawBody
            ? { "Content-Type": rawBody.type }
            : body === undefined ? {} : { "Content-Type": "application/json" }),
          ...requestOptions.headers,
        },
        signal: controller.signal,
      });
      const payload = await response.json() as ApiSuccess<T> | ApiFailure;

      if (!response.ok || !payload.success) {
        const error = payload.success ? undefined : payload.error;
        throw new ApiError(
          error?.message ?? "La requête a échoué.",
          error?.code ?? "HTTP_ERROR",
          response.status,
          error?.details,
          error?.requestId,
        );
      }
      return payload.data;
    };

    const requestToken = currentAccessToken;
    try {
      return await send(requestToken);
    } catch (error) {
      if (!(error instanceof ApiError)
        || error.status !== 401
        || !requestToken
        || !refreshAccessToken
        || ["/auth/login", "/auth/register", "/auth/refresh", "/auth/logout"].includes(path)) {
        throw error;
      }

      if (currentAccessToken !== requestToken) {
        if (!currentAccessToken) throw error;
        return await send(currentAccessToken);
      }

      if (!pendingRefresh) {
        pendingRefresh = refreshAccessToken().finally(() => {
          pendingRefresh = null;
        });
      }
      const renewedToken = await pendingRefresh;
      if (!renewedToken) throw error;
      return await send(renewedToken);
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError(
        "Le serveur met trop de temps à répondre.",
        "REQUEST_TIMEOUT",
        408,
      );
    }
    throw new ApiError(
      "Impossible de joindre le service HERITIA. Vérifiez votre connexion et réessayez.",
      "NETWORK_ERROR",
      0,
    );
  } finally {
    window.clearTimeout(timeout);
  }
}
