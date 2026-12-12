export type ApiErrorKind = "http" | "network" | "contract";

export interface NormalizedApiErrorShape {
  kind: ApiErrorKind;
  code: string;
  message: string;
  status: number | null;
}

/** Unified typed error surfaced by api-client across HTTP, network, and Zod contract failures. */
export class ApiError extends Error implements NormalizedApiErrorShape {
  readonly kind: ApiErrorKind;
  readonly code: string;
  readonly status: number | null;
  readonly detail: string;

  constructor({ kind, code, message, status }: NormalizedApiErrorShape) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.code = code;
    this.status = status;
    this.detail = message;
  }
}

export function normalizeUnknownError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }
  if (error instanceof Error) {
    return new ApiError({
      kind: "network",
      code: "NETWORK_ERROR",
      message: error.message || "Unable to reach the server.",
      status: null,
    });
  }
  return new ApiError({
    kind: "network",
    code: "UNKNOWN_ERROR",
    message: "An unexpected network error occurred.",
    status: null,
  });
}
