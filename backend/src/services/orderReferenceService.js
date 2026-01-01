/**
 * Format une date en DDMMYY
 * Exemple : 18 décembre 2025 → 181225
 */
function formatDateToDDMMYY(dateInput) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);

  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid order creation date");
  }

  const day = String(date.getDate()).padStart(2, "0");        // DD
  const month = String(date.getMonth() + 1).padStart(2, "0"); // MM
  const year = String(date.getFullYear()).slice(-2);         // YY

  return `${day}${month}${year}`;
}

/**
 * Génère la référence de commande
 * Format : TN-{sellerId}-{clientId}-{DDMMYY}-{orderId}
 * Exemple : TN-16-18-181225-42
 */
function generateOrderReference({ orderId, sellerId, clientId, createdAt }) {
  if (!orderId || !sellerId || !clientId) {
    throw new Error("Missing order identifiers to generate reference");
  }

  const datePart = formatDateToDDMMYY(createdAt ?? new Date());

  return `TN-${sellerId}-${clientId}-${datePart}-${orderId}`;
}

module.exports = {
  formatDateToDDMMYY,
  generateOrderReference,
};
