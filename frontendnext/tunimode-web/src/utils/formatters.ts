export const formatAmount = (value?: number | null) =>
  Number(value ?? 0).toFixed(2);

export const formatOrderDate = (value?: string | null) => {
  if (!value) return "Date inconnue";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "Date inconnue";

  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(parsed);
};
