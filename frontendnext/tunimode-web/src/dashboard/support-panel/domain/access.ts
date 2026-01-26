export const canAccessGestion = (role?: string | null) => {
  const normalized = role?.toLowerCase();
  return (
    normalized === "admin" ||
    normalized === "support" ||
    normalized === "superadmin"
  );
};
