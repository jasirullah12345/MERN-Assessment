import type { ErrorCode } from "@/server/http/errors";

export type ApiSuccess<T> = { data: T };
export type ApiFailure = {
  error: { code: ErrorCode; message: string; details?: unknown };
};

/**
 * Thrown by `api()` when the server returns { error: … } or when the
 * network / parse itself failed. Carries the standardized error code so
 * UI can branch on it without inspecting free-form messages.
 */
export class ApiError extends Error {
  readonly code: ErrorCode | "NETWORK" | "PARSE";
  readonly status: number;
  readonly details?: unknown;

  constructor(
    code: ErrorCode | "NETWORK" | "PARSE",
    message: string,
    status: number,
    details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export type ApiOptions = Omit<RequestInit, "body"> & { body?: unknown };

/**
 * Typed fetch wrapper that returns the unwrapped `data` on success and
 * throws an ApiError on failure. Always sends credentials so the session
 * cookie rides along.
 */
export async function api<T>(
  path: string,
  { body, headers, ...init }: ApiOptions = {},
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      ...init,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (err) {
    throw new ApiError(
      "NETWORK",
      err instanceof Error ? err.message : "Network error",
      0,
    );
  }

  let payload: ApiSuccess<T> | ApiFailure;
  try {
    payload = (await res.json()) as ApiSuccess<T> | ApiFailure;
  } catch {
    throw new ApiError("PARSE", "Invalid response from server", res.status);
  }

  if (!res.ok || "error" in payload) {
    const err = "error" in payload ? payload.error : null;
    throw new ApiError(
      err?.code ?? "INTERNAL",
      err?.message ?? `Request failed with status ${res.status}`,
      res.status,
      err?.details,
    );
  }

  return payload.data;
}
