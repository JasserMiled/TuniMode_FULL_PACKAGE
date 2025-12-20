import { User } from "@/src/models/User";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

const CSRF_METHODS: HttpMethod[] = ["POST", "PUT", "PATCH", "DELETE"];

let csrfToken: string | null = null;
let csrfTokenPromise: Promise<string> | null = null;
let currentUser: User | null = null;

export const getCurrentUser = () => currentUser;

export const setAuthContext = (user: User | null) => {
  currentUser = user;
};

export const clearAuthContext = () => {
  currentUser = null;
};

export const setCsrfToken = (token: string | null) => {
  csrfToken = token;
};

const shouldSendCsrf = (method?: string) =>
  CSRF_METHODS.includes((method ?? "GET").toUpperCase() as HttpMethod);

const isFormData = (body: BodyInit | null | undefined): body is FormData =>
  typeof FormData !== "undefined" && body instanceof FormData;

export const fetchCsrfToken = async (force = false): Promise<string> => {
  if (csrfToken && !force) return csrfToken;
  if (csrfTokenPromise && !force) return csrfTokenPromise;

  csrfTokenPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/csrf-token`, {
        credentials: "include",
      });
      if (!res.ok) {
        throw new Error("Impossible de récupérer le token CSRF");
      }
      const data = (await res.json()) as { csrfToken?: string };
      if (!data.csrfToken) {
        throw new Error("Réponse CSRF invalide");
      }
      csrfToken = data.csrfToken;
      return csrfToken;
    } finally {
      csrfTokenPromise = null;
    }
  })();

  return csrfTokenPromise;
};

export const ensureCsrfToken = async () => fetchCsrfToken(false);

export const jsonHeaders = (csrfRequired = false) => {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (csrfRequired && csrfToken) {
    headers["X-CSRF-Token"] = csrfToken;
  }
  return headers;
};

export type ApiFetchOptions = Omit<RequestInit, "headers"> & {
  headers?: HeadersInit;
  json?: unknown;
  retryOnCsrfFailure?: boolean;
};

const buildInit = (options: ApiFetchOptions): {
  init: RequestInit;
  needsCsrf: boolean;
} => {
  const method = (options.method ?? "GET").toUpperCase();
  const headers = new Headers(options.headers ?? {});
  const needsCsrf = shouldSendCsrf(method);

  let body: BodyInit | null | undefined = options.body ?? null;

  if (options.json !== undefined) {
    body = JSON.stringify(options.json);
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
  }

  const init: RequestInit = {
    ...options,
    method,
    headers,
    body,
    credentials: "include",
  };

  // Avoid forcing multipart content type; browser sets boundaries automatically.
  if (isFormData(body)) {
    headers.delete("Content-Type");
  }

  return { init, needsCsrf };
};

export const apiFetch = async (
  input: RequestInfo | URL,
  options: ApiFetchOptions = {}
): Promise<Response> => {
  const { init, needsCsrf } = buildInit(options);

  const headers = init.headers as Headers;

  if (needsCsrf) {
    const token = await ensureCsrfToken();
    if (token && !headers.has("X-CSRF-Token")) {
      headers.set("X-CSRF-Token", token);
    }
  }

  const performFetch = () => fetch(input, init);
  let res = await performFetch();

  if (
    needsCsrf &&
    res.status === 403 &&
    options.retryOnCsrfFailure !== false
  ) {
    const freshToken = await fetchCsrfToken(true);
    if (freshToken) {
      headers.set("X-CSRF-Token", freshToken);
      res = await performFetch();
    }
  }

  return res;
};

export const handleResponse = async <T>(
  res: Response,
  defaultError: string
): Promise<T> => {
  if (!res.ok) {
    let message = defaultError;
    try {
      const data = await res.json();
      message =
        ((data as Record<string, unknown>)["message"] as string) ?? message;
    } catch {
      // ignore
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
};

export type PaginatedPayload<T> = {
  data?: T[];
  items?: T[];
  rows?: T[];
  total?: number;
  page?: number;
  pageSize?: number;
};

const extractArray = <T>(payload: unknown): T[] => {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === "object") {
    const obj = payload as PaginatedPayload<T>;
    if (Array.isArray(obj.data)) return obj.data;
    if (Array.isArray(obj.items)) return obj.items;
    if (Array.isArray(obj.rows)) return obj.rows;
  }
  return [];
};

export const extractPagination = <T>(payload: unknown) => {
  const items = extractArray<T>(payload);
  const meta =
    payload && typeof payload === "object"
      ? (payload as PaginatedPayload<T>)
      : {};

  return {
    items,
    total: typeof meta.total === "number" ? meta.total : items.length,
    page: typeof meta.page === "number" ? meta.page : 1,
    pageSize:
      typeof meta.pageSize === "number" ? meta.pageSize : items.length,
  };
};
