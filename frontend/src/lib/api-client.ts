import { z } from "zod";

import { ApiError } from "@/lib/api-error";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000";

const BackendErrorEnvelopeSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
  }),
});

export interface ApiRequestOptions<TOut> {
  path: string;
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  inputSchema?: z.ZodTypeAny;
  outputSchema: z.ZodType<TOut>;
  headers?: Record<string, string>;
}

export function validateInput<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new ApiError({
      kind: "contract",
      code: "INVALID_REQUEST_INPUT",
      message: result.error.issues[0]?.message ?? "Invalid request parameters",
      status: null,
    });
  }
  return result.data;
}

/**
 * Shared three-layer HTTP transport:
 * 1) Validate outbound input with Zod
 * 2) Perform HTTP request with network error normalization
 * 3) Validate response contract with Zod and map HTTP/contract errors to ApiError
 */
export async function apiRequest<TOut>({
  path,
  method = "GET",
  body,
  inputSchema,
  outputSchema,
  headers,
}: ApiRequestOptions<TOut>): Promise<TOut> {
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const validatedBody = !isFormData && inputSchema ? validateInput(inputSchema, body) : body;

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      body:
        method === "GET"
          ? undefined
          : isFormData
            ? (validatedBody as FormData)
            : JSON.stringify(validatedBody ?? {}),
      headers: isFormData
        ? headers
        : {
            "Content-Type": "application/json",
            ...(headers ?? {}),
          },
      cache: "no-store",
    });
  } catch (err) {
    throw new ApiError({
      kind: "network",
      code: "NETWORK_ERROR",
      message: err instanceof Error ? err.message : "Unable to reach the server.",
      status: null,
    });
  }

  let rawJson: unknown = null;
  try {
    rawJson = await res.json();
  } catch {
    if (!res.ok) {
      throw new ApiError({
        kind: "http",
        code: "HTTP_ERROR",
        message: `Request failed (${res.status})`,
        status: res.status,
      });
    }
    throw new ApiError({
      kind: "contract",
      code: "INVALID_JSON_RESPONSE",
      message: "Server returned invalid JSON.",
      status: res.status,
    });
  }

  if (!res.ok) {
    const parsedErr = BackendErrorEnvelopeSchema.safeParse(rawJson);
    if (parsedErr.success) {
      throw new ApiError({
        kind: "http",
        code: parsedErr.data.error.code,
        message: parsedErr.data.error.message,
        status: res.status,
      });
    }
    throw new ApiError({
      kind: "http",
      code: "HTTP_ERROR",
      message: `Request failed (${res.status})`,
      status: res.status,
    });
  }

  const parsedOutput = outputSchema.safeParse(rawJson);
  if (!parsedOutput.success) {
    throw new ApiError({
      kind: "contract",
      code: "INVALID_RESPONSE_CONTRACT",
      message: "Server response failed schema validation.",
      status: res.status,
    });
  }

  return parsedOutput.data;
}
