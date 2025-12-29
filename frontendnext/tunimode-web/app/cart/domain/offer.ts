export const getOfferRange = (total: number) => {
  const min = total * 0.7;
  const max = total;
  return { min, max };
};

export const isOfferValid = (offered: number, total: number) => {
  if (!Number.isFinite(offered)) {
    return false;
  }

  const { min, max } = getOfferRange(total);
  return offered >= min && offered <= max;
};
