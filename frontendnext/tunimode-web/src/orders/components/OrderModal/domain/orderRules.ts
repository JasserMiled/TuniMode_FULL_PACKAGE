import {
  getAvailableDeliveryModes,
  requiresColor,
  requiresSize,
  sanitizeOptions,
  validateDelivery,
} from "@/src/domain/listingRules";
import type { SanitizedOption } from "@/src/domain/listingRules";

export const normalizeQuantity = (value: number): number =>
  Math.max(1, Number(value) || 1);

export type { SanitizedOption };
export {
  getAvailableDeliveryModes,
  requiresColor,
  requiresSize,
  sanitizeOptions,
  validateDelivery,
};
