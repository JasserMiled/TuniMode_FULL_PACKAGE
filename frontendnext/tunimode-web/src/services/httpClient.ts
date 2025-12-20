import { User } from "@/src/models/User";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

let authToken: string | null = null;
let currentUser: User | null = null;

export const getAuthToken = () => authToken;
export const getCurrentUser = () => currentUser;

export const setAuthContext = (token: string | null, user?: User | null) => {
  authToken = token;
  if (user !== undefined) {
    currentUser = user;
  }
};

export const clearAuthContext = () => {
  authToken = null;
  currentUser = null;
};

export const jsonHeaders = (withAuth = false) => {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (withAuth && authToken) {
    headers["Authorization"] = `Bearer ${authToken}`;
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
