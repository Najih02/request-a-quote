import type { ApiError, Category, FieldErrors, QuoteRequest } from "@quotes/shared";

export class RequestError extends Error {
  constructor(
    message: string,
    readonly fields: FieldErrors = {},
  ) {
    super(message);
  }
}

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch (cause) {
    if (init?.signal?.aborted) throw cause;
    throw new RequestError("We can’t reach the server. Check your connection and try again.");
  }
  const body: unknown = await res.json().catch(() => null);
  if (res.ok && body !== null) return body as T;
  const error = (body as ApiError | null)?.error;
  throw new RequestError(
    error?.message ?? "The service isn’t responding right now. Please try again in a moment.",
    error?.fields,
  );
}

export const listRequests = (category: Category | null, signal: AbortSignal) =>
  call<QuoteRequest[]>(
    category ? `/api/requests?${new URLSearchParams({ category })}` : "/api/requests",
    { signal, cache: "no-store" },
  );

export const addRequest = (values: unknown) =>
  call<QuoteRequest>("/api/requests", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });
