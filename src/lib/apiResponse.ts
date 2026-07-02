import { NextResponse } from "next/server";
import { ZodError } from "zod";

/**
 * All API v1 responses follow one of these two shapes:
 *   success: { success: true, data, message? }
 *   error:   { success: false, message, errors? }
 *
 * Keeping this consistent makes the frontend's fetch wrapper trivial and
 * gives the API documentation one contract to describe instead of one
 * per-route.
 */

export function apiSuccess<T>(data: T, message?: string, status = 200) {
  return NextResponse.json(
    { success: true, data, ...(message ? { message } : {}) },
    { status }
  );
}

export function apiError(
  message: string,
  status = 400,
  errors?: Record<string, string[]>
) {
  return NextResponse.json(
    { success: false, message, ...(errors ? { errors } : {}) },
    { status }
  );
}

/** Custom error carrying an HTTP status, thrown from route handlers. */
export class HttpError extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(message: string, status = 400, errors?: Record<string, string[]>) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

/**
 * Central error translator so every route can just `throw` and let this
 * turn it into the right HTTP response, instead of repeating try/catch
 * boilerplate with duplicated status-code logic in every handler.
 */
export function handleApiError(err: unknown) {
  if (err instanceof HttpError) {
    return apiError(err.message, err.status, err.errors);
  }

  if (err instanceof ZodError) {
    const errors: Record<string, string[]> = {};
    for (const issue of err.issues) {
      const key = issue.path.join(".") || "form";
      errors[key] = [...(errors[key] ?? []), issue.message];
    }
    return apiError("Validation failed", 422, errors);
  }

  // MongoDB duplicate key error (e.g. unique email)
  if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: number }).code === 11000
  ) {
    return apiError("A record with this value already exists", 409);
  }

  console.error("Unhandled API error:", err);
  return apiError("Something went wrong on our end", 500);
}
