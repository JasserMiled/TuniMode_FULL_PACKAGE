const MONTH_ABBREVIATIONS = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
];

function formatDateToMMMDDYY(dateInput) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid order creation date");
  }

  const month = MONTH_ABBREVIATIONS[date.getMonth()] ?? "UNK";
  const day = String(date.getDate()).padStart(2, "0");
  const year = String(date.getFullYear()).slice(-2);

  return `${month}${day}${year}`;
}

function generateOrderReference({ orderId, sellerId, clientId, createdAt }) {
  if (!orderId || !sellerId || !clientId) {
    throw new Error("Missing order identifiers to generate reference");
  }

  const datePart = formatDateToMMMDDYY(createdAt ?? new Date());
  return `TN-${sellerId}-${clientId}-${datePart}-${orderId}`;
}

module.exports = {
  formatDateToMMMDDYY,
  generateOrderReference,
};
