export type ApiErrorCode =
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "METHOD_NOT_ALLOWED"
  | "VALIDATION_FAILED"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "PAYLOAD_TOO_LARGE"
  | "UPSTREAM_UNAVAILABLE"
  | "INTERNAL_ERROR";

export interface ApiSuccess<T> {
  ok: true;
  data: T;
  correlationId: string;
}

export interface ApiFailure {
  ok: false;
  error: {
    code: ApiErrorCode;
    message: string;
    details?: readonly ValidationIssue[];
  };
  correlationId: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export interface ValidationIssue {
  path: string;
  code: string;
}

export interface PageRequest {
  cursor?: string;
  limit?: number;
}

export interface PageResult<T> {
  items: readonly T[];
  nextCursor: string | null;
}

export type IdempotencyKey = string & { readonly __brand: "IdempotencyKey" };

const API_ERROR_CODES: readonly ApiErrorCode[] = [
  "UNAUTHENTICATED",
  "FORBIDDEN",
  "NOT_FOUND",
  "METHOD_NOT_ALLOWED",
  "VALIDATION_FAILED",
  "CONFLICT",
  "RATE_LIMITED",
  "PAYLOAD_TOO_LARGE",
  "UPSTREAM_UNAVAILABLE",
  "INTERNAL_ERROR"
];

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function isApiErrorCode(value: unknown): value is ApiErrorCode {
  return typeof value === "string" && API_ERROR_CODES.includes(value as ApiErrorCode);
}

export function isIdempotencyKey(value: unknown): value is IdempotencyKey {
  return isNonEmptyString(value);
}

/**
 * The deployment boundary supplies its own configured limit. This package
 * deliberately does not choose an unapproved production payload threshold.
 */
export function isWithinConfiguredBodyLimit(
  contentLength: number,
  configuredMaximum: number
): boolean {
  return Number.isSafeInteger(contentLength)
    && Number.isSafeInteger(configuredMaximum)
    && contentLength >= 0
    && configuredMaximum >= 0
    && contentLength <= configuredMaximum;
}
