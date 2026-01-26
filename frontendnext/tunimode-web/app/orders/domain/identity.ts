export const getInitials = (name?: string | null) => {
  if (!name) return "?";

  const parts = name
    .split(" ")
    .map((part) => part.trim())
    .filter(Boolean);

  const initials = parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
  return initials.slice(0, 2) || "?";
};
