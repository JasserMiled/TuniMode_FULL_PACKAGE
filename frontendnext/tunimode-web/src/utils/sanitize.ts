const ENTITY_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
  "`": "&#96;",
};

const CONTROL_CHARS = /[\u0000-\u001F\u007F-\u009F]/g;

/**
 * Removes control characters and encodes dangerous HTML entities to prevent XSS
 * when rendering user-provided text returned from the API.
 */
export const sanitizeText = (value: unknown): string => {
  if (typeof value !== "string") return "";

  const withoutControl = value.replace(CONTROL_CHARS, "").trim();

  return withoutControl.replace(/[&<>"'`]/g, (char) => ENTITY_MAP[char]);
};

export const sanitizeList = (values?: Array<string | null | undefined>, separator = ", "): string => {
  if (!values) return "";
  return values
    .map((item) => sanitizeText(item))
    .filter(Boolean)
    .join(separator);
};
