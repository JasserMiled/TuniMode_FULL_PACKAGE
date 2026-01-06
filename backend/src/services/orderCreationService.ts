import type { PoolClient } from "pg";
import { createOrderWithItems as createOrderWithItemsJs } from "./orderCreationService";

export type OrderCreationItem = {
  variant_id: number;
  quantity: number;
};

export type OrderCreationParams = {
  clientId: number;
  items: OrderCreationItem[];
  variantsById: Map<number, any>;
  deliveryModes?: Record<number, "retrait" | "livraison" | "">;
  deliveryAddresses?: Record<number, string>;
  deliveryPhones?: Record<number, string>;
  paymentModes?: Record<number, "main_propre" | "en_ligne">;
  unitPriceOverrides?: Record<number, number>;
  offerId?: number | null;
  orderType?: "STANDARD_ORDER" | "OFFER_ORDER";
  client?: PoolClient;
};

export type OrderCreationResult = Promise<{
  order: any;
  sellerOrders: Array<any>;
}>;

export const createOrderWithItems = (
  params: OrderCreationParams
): OrderCreationResult => createOrderWithItemsJs(params);
