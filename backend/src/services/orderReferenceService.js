/**
 * Format une date en DDMMYYYY
 * Exemple : 18 décembre 2025 → 18122025
 */
function formatDateToDDMMYYYY(dateInput) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);

  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid order creation date");
  }

  const day = String(date.getDate()).padStart(2, "0");        // DD
  const month = String(date.getMonth() + 1).padStart(2, "0"); // MM
  const year = String(date.getFullYear());                   // YYYY

  return `${day}${month}${year}`;
}

/**
 * Génère la référence de commande
 * Format : TN-ORD-DDMMYYYY-XXXXXX
 * Exemple : TN-ORD-18122025-000042
 */
function generateOrderReference({ orderId, createdAt }) {
  if (!orderId) {
    throw new Error("Missing order id to generate reference");
  }

  const datePart = formatDateToDDMMYYYY(createdAt ?? new Date());
  const paddedOrderId = String(orderId).padStart(6, "0");

  return `TN-ORD-${datePart}-${paddedOrderId}`;
}

/**
 * Génère la référence d'une commande vendeur
 * Format : <order_reference>-SNN
 * Exemple : TN-ORD-18122025-000042-S01
 */
function generateSellerOrderReference({ orderReference, sequence }) {
  if (!orderReference) {
    throw new Error("Missing order reference to generate seller reference");
  }
  if (!sequence) {
    throw new Error("Missing seller order sequence to generate reference");
  }
  const paddedSequence = String(sequence).padStart(2, "0");
  return `${orderReference}-S${paddedSequence}`;
}

module.exports = {
  formatDateToDDMMYYYY,
  generateOrderReference,
  generateSellerOrderReference,
};
