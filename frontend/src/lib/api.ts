/**
 * Single place that talks to the backend.
 *
 * - The access token lives in memory only, never in localStorage.
 * - The refresh token is an httpOnly cookie the JavaScript cannot read.
 * - On a 401 the client tries one refresh, then repeats the request.
 */

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? "/api";

export type ApiErrorBody = {
  error: { code: string; message: string; details?: unknown };
};

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }

  /** Field errors from a 422 response, keyed by field name. */
  get fieldErrors(): Record<string, string> {
    if (!Array.isArray(this.details)) return {};
    const result: Record<string, string> = {};
    for (const item of this.details) {
      if (item && typeof item === "object" && "field" in item && "message" in item) {
        const field = String((item as { field: unknown }).field);
        if (field && !result[field]) result[field] = String((item as { message: unknown }).message);
      }
    }
    return result;
  }
}

let accessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}

async function rawRequest(path: string, init: RequestInit): Promise<Response> {
  return fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...(init.headers ?? {}),
    },
  });
}

async function parse<T>(response: Response): Promise<T> {
  if (response.status === 204) return undefined as T;

  const text = await response.text();
  const body = text ? (JSON.parse(text) as unknown) : null;

  if (!response.ok) {
    const error = (body as ApiErrorBody | null)?.error;
    throw new ApiError(
      response.status,
      error?.code ?? "REQUEST_FAILED",
      error?.message ?? "The request failed.",
      error?.details,
    );
  }

  return (body as { data: T } | null)?.data as T;
}

/** Calls the refresh endpoint once, even when several requests need it. */
export function refreshSession(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE}/auth/refresh`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    })
      .then(async (response) => {
        if (!response.ok) return null;
        const body = (await response.json()) as { data: { accessToken: string } };
        accessToken = body.data.accessToken;
        return accessToken;
      })
      .catch(() => null)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function request<T>(
  path: string,
  options: { method?: string; body?: unknown; auth?: boolean } = {},
): Promise<T> {
  const init: RequestInit = {
    method: options.method ?? "GET",
    ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
  };

  let response = await rawRequest(path, init);

  if (response.status === 401 && options.auth !== false) {
    const token = await refreshSession();
    if (token) {
      response = await rawRequest(path, init);
    }
  }

  return parse<T>(response);
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) => request<T>(path, { method: "POST", body }),
  patch: <T>(path: string, body?: unknown) => request<T>(path, { method: "PATCH", body }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),
};
