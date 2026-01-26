import type { ComponentProps } from "react";
import SellerOtherListingsSection from "@/src/components/listing-detail/SellerOtherListingsSection";

type SellerListingsSectionProps = ComponentProps<typeof SellerOtherListingsSection>;

export default function SellerListingsSection(props: SellerListingsSectionProps) {
  return <SellerOtherListingsSection {...props} />;
}
