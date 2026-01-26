import { type SyntheticEvent } from "react";
import { Order } from "@/src/models/Order";
import SellerOrderActions from "@/src/orders/components/OrderActions/SellerOrderActions";
import ClientOrderActions from "@/src/orders/components/OrderActions/ClientOrderActions";

type OrderActionsPanelProps = {
  order: Order;
  showSellerActions: boolean;
  showClientActions: boolean;
  onRefetch: () => Promise<void>;
  onStopPropagation: (event: SyntheticEvent) => void;
};

export const OrderActionsPanel = ({
  order,
  showSellerActions,
  showClientActions,
  onRefetch,
  onStopPropagation,
}: OrderActionsPanelProps) => (
  <div className="flex w-full flex-col gap-2 md:min-w-[180px] md:w-auto">
    {showSellerActions && (
      <SellerOrderActions
        order={order}
        onStopPropagation={onStopPropagation}
        refetchOrders={onRefetch}
      />
    )}
    {showClientActions && (
      <ClientOrderActions
        order={order}
        onStopPropagation={onStopPropagation}
        refetchOrders={onRefetch}
      />
    )}
  </div>
);
