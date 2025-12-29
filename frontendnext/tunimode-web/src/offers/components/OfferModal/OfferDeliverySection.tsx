import React from "react";
import DeliverySection, {
  type DeliveryMode,
  type DeliverySectionProps,
} from "@/src/components/ui/DeliverySection";

type OfferDeliverySectionProps = DeliverySectionProps;

const OfferDeliverySection: React.FC<OfferDeliverySectionProps> = (props) => {
  return <DeliverySection {...props} />;
};

export type { DeliveryMode };
export default OfferDeliverySection;
