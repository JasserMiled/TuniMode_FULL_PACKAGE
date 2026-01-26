import { Listing } from "@/src/models/Listing";
import { OrderItem } from "@/src/models/Order";
import ListingCard from "@/src/components/ListingCard";
import { buildListingStub, getItemLabel } from "../domain/orderItems";

type OrderItemsCardProps = {
  items: OrderItem[];
  itemsTotalQuantity: number;
  listing: Listing | null;
  listingError: string | null;
  isListingLoading: boolean;
};

export const OrderItemsCard = ({
  items,
  itemsTotalQuantity,
  listing,
  listingError,
  isListingLoading,
}: OrderItemsCardProps) => (
  <div className="space-y-3 rounded-2xl bg-gray-50 p-4">
    <div className="flex items-center justify-between">
      <p className="text-sm font-semibold text-gray-700">Articles</p>
      <p className="text-xs text-gray-500">
        {itemsTotalQuantity} article
        {itemsTotalQuantity > 1 ? "s" : ""}
      </p>
    </div>
    {items.length > 0 ? (
      <ul className="space-y-3">
        {items.map((item) => {
          const resolvedListing =
            listing && listing.id === item.listingId ? listing : buildListingStub(item);
          return (
            <li key={`${item.listingId}-${item.variantId}`}>
              <div className="flex items-start gap-3">
                <div className="shrink-0">
                  <ListingCard listing={resolvedListing} miniature />
                </div>
                <div className="space-y-1 text-sm text-gray-700">
                  <p className="font-medium text-gray-800">{getItemLabel(item)}</p>
                  <p className="text-xs text-gray-500">Quantité : {item.quantity}</p>
                  {item.listingReferenceCode && (
                    <p className="text-xs text-gray-500">
                      Réf. annonce :{" "}
                      <span className="font-medium text-gray-700">
                        {item.listingReferenceCode}
                      </span>
                    </p>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    ) : (
      <p className="text-sm text-gray-600">
        {listingError ??
          (isListingLoading ? "Chargement de l’annonce…" : "Annonce supprimée")}
      </p>
    )}
  </div>
);
