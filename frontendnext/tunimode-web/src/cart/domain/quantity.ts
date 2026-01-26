export const normalizeAddQuantity = (quantity?: number) => {
  return quantity ?? 1;
};

export const normalizeUpdateQuantity = (quantity: number) => {
  return Math.max(1, Math.floor(quantity));
};
