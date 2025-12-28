export type StorageKind = "local" | "session";

const getStorage = (kind: StorageKind) => {
  if (typeof window === "undefined") return null;
  return kind === "local" ? window.localStorage : window.sessionStorage;
};

export const readJson = <T>(key: string, kind: StorageKind): T | null => {
  const storage = getStorage(kind);
  if (!storage) return null;
  const raw = storage.getItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
};

export const writeJson = <T>(key: string, kind: StorageKind, data: T) => {
  const storage = getStorage(kind);
  if (!storage) return;
  storage.setItem(key, JSON.stringify(data));
};

export const removeStoredItem = (key: string, kind: StorageKind) => {
  const storage = getStorage(kind);
  if (!storage) return;
  storage.removeItem(key);
};
