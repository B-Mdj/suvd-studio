import type { FieldIssue } from "@suvd/shared";
import type { z } from "zod";
import { ApiError } from "./api-error";

/** Parses untrusted input, or throws a 400 that names the bad fields. */
export function validate<T extends z.ZodType>(schema: T, input: unknown): z.output<T> {
  const result = schema.safeParse(input);
  if (result.success) return result.data;

  const fields: Record<string, FieldIssue> = {};
  for (const { path } of result.error.issues) {
    if (path.length > 0) fields[path.join(".")] = "invalid";
  }
  throw new ApiError(400, "VALIDATION", fields);
}
