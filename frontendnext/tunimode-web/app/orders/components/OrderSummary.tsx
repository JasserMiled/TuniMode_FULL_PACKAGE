import { ReactNode } from "react";
import { Order } from "@/src/models/Order";
import { getOrderStatusColor, getOrderStatusLabel } from "@/src/utils/orderStatus";
import { OrderMetaInfo } from "./OrderMetaInfo";

type OrderSummaryProps = {
  order: Order;
  isOfferOrder: boolean;
  metaInfoProps: React.ComponentProps<typeof OrderMetaInfo>;
  actions: ReactNode;
  children?: ReactNode;
};

export const OrderSummary = ({
  order,
  isOfferOrder,
  metaInfoProps,
  actions,
  children,
}: OrderSummaryProps) => (
  <div className="space-y-6 rounded-2xl bg-gray-50 p-6">
    <div className="flex flex-col items-start gap-6 md:flex-row md:justify-between">
      <div className="space-y-3">
        <div>
          <span className="mr-2 text-sm text-gray-600">Statut :</span>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${getOrderStatusColor(
              order.status
            )}`}
          >
            {getOrderStatusLabel(order.status)}
          </span>
          {isOfferOrder && (
            <span className="ml-3 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
              Offre
            </span>
          )}
        </div>
        <OrderMetaInfo {...metaInfoProps} />
      </div>
      {actions}
    </div>
    {children}
  </div>
);
