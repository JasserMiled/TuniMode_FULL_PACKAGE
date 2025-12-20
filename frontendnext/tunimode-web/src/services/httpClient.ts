import { User } from "@/src/models/User";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

let csrfToken: string | null = null;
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

export const fetchCsrfToken = async (): Promise<string> => {
  const res = await fetch(`${API_BASE_URL}/csrf`, {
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
};

export const ensureCsrfToken = async () => csrfToken ?? fetchCsrfToken();

export const jsonHeaders = (csrfRequired = false) => {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (csrfRequired && csrfToken) {
    headers["X-CSRF-Token"] = csrfToken;
  }
  return headers;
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
