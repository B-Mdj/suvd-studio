import type { ApiErrorCode, FieldIssue } from "@suvd/shared";

export class ApiError extends Error {
  override readonly name = "ApiError";

  constructor(
    readonly status: number,
    readonly code: ApiErrorCode,
    readonly fields?: Record<string, FieldIssue>,
    options?: ErrorOptions,
  ) {
    super(code, options);
  }

  static field(name: string, issue: FieldIssue): ApiError {
    return new ApiError(400, "VALIDATION", { [name]: issue });
  }
}
