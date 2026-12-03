import {
  ACCESS_TOKEN_STORAGE_KEY,
  clearStoredAuthSession,
} from "@/lib/auth/storage";

export const AUTH_SESSION_EXPIRED_EVENT = "avasri-admin:session-expired";

/** Standard success envelope returned by the Avasri Express API. */
export interface ApiSuccess<TData> {
  readonly success: true;
  readonly message: string;
  readonly data: TData;
  readonly meta?: Readonly<Record<string, unknown>>;
}

interface ApiFailure {
  readonly success?: false;
  readonly message?: string;
  readonly errors?: readonly unknown[];
}

/** Typed HTTP error; status lets auth code distinguish invalid credentials from network failures. */
export class ApiClientError extends Error {
  public constructor(
    message: string,
    public readonly status: number,
    public readonly details: readonly unknown[] = [],
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

interface ApiRequestOptions {
  /** Set false for public endpoints such as Admin login, password recovery and Owner activation. */
  readonly authenticated?: boolean;
}

/** Read the public API URL; this is an address, never a secret. */
function getApiBaseUrl(): string {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  if (!baseUrl) {
    throw new Error(
      "NEXT_PUBLIC_API_BASE_URL is not configured. Add it to .env.local and restart Next.js.",
    );
  }
  return baseUrl.replace(/\/$/, "");
}

/**
 * Send a typed request to the shared Express backend.
 * The Admin portal does not send X-Property-Id: its authorization is global
 * platform_admin access rather than a property membership.
 */
export async function apiRequest<TData>(
  path: string,
  init: RequestInit = {},
  options: ApiRequestOptions = {},
): Promise<ApiSuccess<TData>> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");

  if (init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (options.authenticated === false) {
    // Public endpoints must not inherit credentials accidentally supplied by a caller.
    // This is important for Owner activation, which must never use an Admin token or
    // a property-scoped header from another part of the browser application.
    headers.delete("Authorization");
    headers.delete("X-Property-Id");
  } else {
    const accessToken = window.localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
    if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
  }

  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, {
      ...init,
      headers,
      cache: "no-store",
      credentials: "omit",
    });
  } catch {
    throw new ApiClientError(
      "Unable to reach the Avasri API. Check that the backend is running, NEXT_PUBLIC_API_BASE_URL is correct, and the API CORS allowlist includes this Admin application's origin.",
      0,
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new ApiClientError(
      `The API returned an unreadable response (HTTP ${response.status}).`,
      response.status,
    );
  }

  const body = payload as ApiSuccess<TData> | ApiFailure;

  const failure = body as ApiFailure;
  const failureMessage = failure.message ?? `The API request failed (HTTP ${response.status}).`;
  const isExpiredJwt = /\b(jwt\s+)?expired\b|expired\s+(jwt|token)|token\s+has\s+expired/i.test(
    failureMessage,
  );

  // Treat an expired JWT as an expired session even if the backend mistakenly
  // reports HTTP 500 instead of the correct HTTP 401. Public auth endpoints
  // (login, password recovery, etc.) must never clear an existing session here.
  if (options.authenticated !== false && (response.status === 401 || isExpiredJwt)) {
    clearStoredAuthSession();
    window.dispatchEvent(new Event(AUTH_SESSION_EXPIRED_EVENT));
    throw new ApiClientError(failureMessage, 401, failure.errors ?? []);
  }

  if (!response.ok || body.success !== true) {
    throw new ApiClientError(
      failureMessage,
      response.status,
      failure.errors ?? [],
    );
  }

  return body as ApiSuccess<TData>;
}
