export const extractErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Une erreur est survenue";

export const resolveListingErrorMessage = (message: string) => {
  const lower = message.toLowerCase();
  if (lower.includes("supprimée définitivement") || lower.includes("introuvable")) {
    return "Annonce supprimée";
  }
  if (lower.includes("supprimée")) {
    return "Annonce supprimée";
  }
  return "Impossible de charger l’annonce";
};
