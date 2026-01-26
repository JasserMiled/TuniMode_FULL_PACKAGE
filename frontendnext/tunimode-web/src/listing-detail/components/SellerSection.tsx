import type { ComponentProps } from "react";
import SellerCardBox from "@/src/components/listing-detail/SellerCardBox";

type SellerSectionProps = ComponentProps<typeof SellerCardBox>;

export default function SellerSection(props: SellerSectionProps) {
  return <SellerCardBox {...props} />;
}
