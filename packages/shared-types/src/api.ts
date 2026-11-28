export const ErrorCode = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NO_AVAILABILITY: 'NO_AVAILABILITY',               // guest: no table fits (after retries)
  TABLE_UNAVAILABLE: 'TABLE_UNAVAILABLE',           // host: the pinned table is taken
  IDEMPOTENCY_KEY_REUSED: 'IDEMPOTENCY_KEY_REUSED',
} as const;

export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

export type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; error: { code: ErrorCode; message: string } };