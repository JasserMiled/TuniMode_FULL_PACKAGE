import React from "react";
import DeliverySection, {
  type DeliveryMode,
  type DeliverySectionProps,
} from "@/components/ui/DeliverySection";

type OrderDeliverySectionProps = DeliverySectionProps;

const OrderDeliverySection: React.FC<OrderDeliverySectionProps> = (props) => {
  return <DeliverySection {...props} />;
};

export type { DeliveryMode };
export default OrderDeliverySection;
