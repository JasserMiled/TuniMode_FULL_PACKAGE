export const formatNumber = (value: number) =>
  new Intl.NumberFormat("fr-FR").format(value);

export const formatCurrency = (value: number) =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
