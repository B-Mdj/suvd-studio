import type { ApiErrorBody } from "@suvd/shared";
import type { ErrorRequestHandler, RequestHandler } from "express";
import { z } from "zod";
import { ApiError } from "../lib/api-error";

// What express.json() and the router throw (http-errors).
const httpErrorSchema = z.object({
  status: z.number().int().min(400).max(499),
  type: z.string().optional(),
});

export const notFound: RequestHandler = () => {
  throw new ApiError(404, "NOT_FOUND");
};

function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  const http = httpErrorSchema.safeParse(error);
  if (!http.success) return new ApiError(500, "INTERNAL", undefined, { cause: error });
  if (http.data.type === "entity.parse.failed") return new ApiError(400, "INVALID_JSON");
  if (http.data.status === 413) return new ApiError(413, "PAYLOAD_TOO_LARGE");
  return new ApiError(http.data.status, "BAD_REQUEST");
}

// Express recognises error handlers by their four parameters.
export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  const { status, code, fields, cause } = toApiError(error);
  // Request bodies hold names and phone numbers, so only the cause is logged.
  if (status >= 500) console.error(code, cause);
  const body: ApiErrorBody = fields ? { error: code, fields } : { error: code };
  res.status(status).json(body);
};
