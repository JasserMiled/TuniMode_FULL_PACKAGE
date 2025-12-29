import {
  SanitizedOption,
  getAvailableDeliveryModes,
  requiresColor,
  requiresSize,
  sanitizeOptions,
  validateDelivery,
} from "@/src/domain/listingRules";

export const normalizeQuantity = (value: number): number =>
  Math.max(1, Number(value) || 1);

export {
  SanitizedOption,
  getAvailableDeliveryModes,
  requiresColor,
  requiresSize,
  sanitizeOptions,
  validateDelivery,
};
