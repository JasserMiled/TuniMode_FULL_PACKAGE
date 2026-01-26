import { type SyntheticEvent, memo } from "react";
import { Order } from "@/src/models/Order";
import SellerOrderActions from "@/src/orders/components/OrderActions/SellerOrderActions";
import ClientOrderActions from "@/src/orders/components/OrderActions/ClientOrderActions";

type OrderActionsBlockProps = {
  orders: Order[];
  variant: "seller" | "client";
  refetchOrders: () => Promise<any>;
  onStopPropagation: (event: SyntheticEvent) => void;
};

const OrderActionsBlockComponent = ({
  orders,
  variant,
  refetchOrders,
  onStopPropagation,
}: OrderActionsBlockProps) => {
  const ActionComponent = variant === "seller" ? SellerOrderActions : ClientOrderActions;

  return (
    <div className="mt-4 border-t border-neutral-200 pt-3 space-y-3">
      {orders.map((order) => (
        <div
          key={order.id}
          className="rounded-md border border-neutral-200 bg-white px-3 py-2"
          onClick={onStopPropagation}
        >
          <div className="text-xs text-neutral-500">
            Actions pour {order.listingTitle}
          </div>
          {order.receptionMode === "livraison" && (
            <details className="mt-2 rounded-md border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs text-neutral-600">
              <summary className="cursor-pointer font-medium text-neutral-700">
                Livraison
              </summary>
              <div className="mt-2 space-y-1">
                <div>
                  <span className="font-medium">Adresse :</span>{" "}
                  {order.shippingAddress || "—"}
                </div>
                <div>
                  <span className="font-medium">Téléphone :</span>{" "}
                  {order.phone || "—"}
                </div>
              </div>
            </details>
          )}
          <ActionComponent
            order={order}
            onStopPropagation={onStopPropagation}
            refetchOrders={refetchOrders}
          />
        </div>
      ))}
    </div>
  );
};

export const OrderActionsBlock = memo(OrderActionsBlockComponent);
