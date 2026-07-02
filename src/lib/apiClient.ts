"use client";

export interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Record<string, string[]>;
}

export class ApiRequestError extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

/**
 * Thin wrapper around fetch that:
 *  - always sends the httpOnly auth cookie (credentials: "include")
 *  - unwraps our { success, data, message } envelope
 *  - throws ApiRequestError with the server's message on failure, so
 *    every call site can just try/catch and show err.message
 */
export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`/api/v1${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
  });

  const body: ApiEnvelope<T> = await res.json().catch(() => ({
    success: false,
    message: "Unexpected response from server",
  }));

  if (!res.ok || !body.success) {
    throw new ApiRequestError(
      body.message ?? "Request failed",
      res.status,
      body.errors
    );
  }

  return body.data as T;
}
