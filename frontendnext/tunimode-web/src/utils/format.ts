// src/utils/format/formatAmount.ts
export function formatAmount(value?: number | null) {
  return Number(value ?? 0).toFixed(2);
}
