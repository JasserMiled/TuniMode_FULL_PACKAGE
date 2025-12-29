import { Listing } from "@/src/models/Listing";
import {
  SanitizedOption,
  getAvailableDeliveryModes,
  requiresColor,
  requiresSize,
  sanitizeOptions,
  validateDelivery,
} from "@/src/domain/listingRules";

export const computeUnitPrice = (listing: Listing): number =>
  Number(listing.price) || 0;

export const computeDefaultTotal = (unitPrice: number, quantity: number): number =>
  Number((unitPrice * quantity).toFixed(2));

export const computeMinimumTotal = (defaultTotal: number): number =>
  Number((defaultTotal * 0.7).toFixed(2));

export const isPriceValid = (
  proposed: number,
  minimum: number,
  _defaultTotal: number
): boolean => Number.isFinite(proposed) && proposed > 0 && proposed >= minimum;

export {
  SanitizedOption,
  getAvailableDeliveryModes,
  requiresColor,
  requiresSize,
  sanitizeOptions,
  validateDelivery,
};
