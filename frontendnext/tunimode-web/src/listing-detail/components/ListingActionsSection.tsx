import ListingActionsPanel from "@/src/components/listing-detail/ListingActionsPanel";
import type { ListingActionsPanelProps } from "@/src/components/listing-detail/ListingActionsPanel";

type ListingActionsSectionProps = ListingActionsPanelProps;

export default function ListingActionsSection(props: ListingActionsSectionProps) {
  return <ListingActionsPanel {...props} />;
}
