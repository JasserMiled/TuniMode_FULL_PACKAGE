import { useMemo } from "react";
import { Order } from "@/src/models/Order";
import { buildOrderGroups } from "../domain/orderGroups";

export const useOrderGroups = (orders: Order[], isSellerView: boolean) =>
  useMemo(() => buildOrderGroups(orders, isSellerView), [orders, isSellerView]);
