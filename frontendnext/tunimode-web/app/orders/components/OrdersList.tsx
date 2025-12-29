import OrderCard from "@/src/orders/components/OrderCard";
import { Order } from "@/src/models/Order";
import { Listing } from "@/src/models/Listing";

type Props = {
  orders: Order[];
  listingsMap: Record<number, Listing | null>;
  isSellerView: boolean;
  statusLabel: (s: string) => string;
  statusColor: (s: string) => string;
  formatAmount: (n?: number | null) => string;
  formatOrderDate: (d?: string | null) => string;
  refetchOrders: () => Promise<any>;
};

export function OrdersList({
  orders,
  listingsMap,
  isSellerView,
  statusLabel,
  statusColor,
  formatAmount,
  formatOrderDate,
  refetchOrders,
}: Props) {
  return (
    <>
      {orders.map((order) => (
        <OrderCard
          key={order.id}
          order={order}
          listing={listingsMap[order.listingId]}
          isSellerView={isSellerView}
          statusLabel={statusLabel}
          statusColor={statusColor}
          formatAmount={formatAmount}
          formatOrderDate={formatOrderDate}
          refetchOrders={refetchOrders}
        />
      ))}
    </>
  );
}
