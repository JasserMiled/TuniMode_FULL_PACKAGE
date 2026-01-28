import { type SyntheticEvent, memo } from "react";
import { Listing } from "@/src/models/Listing";
import { OrderItem } from "@/src/models/Order";
import ListingCard from "@/src/components/ListingCard";

type OrderItemsListProps = {
  items: OrderItem[];
  itemsSubtotal: number;
  shippingTotal: number;
  formatAmount: (n?: number | null) => string;
  onStopPropagation: (event: SyntheticEvent) => void;
};

const formatCurrency = (
  formatAmount: OrderItemsListProps["formatAmount"],
  value: number
) => `${formatAmount(value)} DT`;

const getItemLabel = (item: OrderItem) => {
  const sizeLabel = item.size ? item.size : null;
  const colorLabel = item.color?.name ? item.color.name : null;
  const variantLabel = [sizeLabel, colorLabel].filter(Boolean).join(" / ");

  return variantLabel
    ? `${item.listingTitle} (${variantLabel})`
    : item.listingTitle;
};

const getItemTotal = (item: OrderItem) =>
  item.totalPrice ?? Number(item.unitPrice ?? 0) * Number(item.quantity ?? 0);

const buildListingStub = (item: OrderItem): Listing => ({
  id: item.listingId,
  sellerId: 0,
  userId: 0,
  title: item.listingTitle,
  description: null,
  price: Number(item.unitPrice ?? item.totalPrice ?? 0),
  imageUrl: null,
  imageUrls: [],
  sizes: [],
  colors: [],
  gender: null,
  condition: null,
  categoryId: null,
  city: null,
  deliveryAvailable: false,
  pickupOnSite: false,
  acceptOffers: false,
  shippingPrice: null,
  freeShippingThreshold: null,
  categoryName: null,
  sellerName: null,
  status: null,
  isDeleted: false,
  referenceCode: item.listingReferenceCode ?? null,
  sellerRating: null,
  sellerReviewsCount: null,
  createdAt: null,
  variants: [],
});

const OrderItemsListComponent = ({
  items,
  itemsSubtotal,
  shippingTotal,
  formatAmount,
  onStopPropagation,
}: OrderItemsListProps) => (
  <>
    <ul className="space-y-2">
      {items.map((item, index) => (
        <li
          key={`${item.listingId}-${index}`}
          className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-[100px] shrink-0" onClick={onStopPropagation}>
              <ListingCard listing={buildListingStub(item)} miniature />
            </div>
            <div className="flex flex-col">
  <span className="font-semibold">
    {item.listingTitle}
  </span>

  {item.size && (
    <span className="text-sm text-neutral-600">
      Taille : {item.size}
    </span>
  )}

  {item.color?.name && (
    <span className="text-sm text-neutral-600">
      Couleur : {item.color.name}
    </span>
  )}
</div>

          </div>
          <span>
            x{item.quantity} {formatCurrency(formatAmount, getItemTotal(item))}
          </span>
        </li>
      ))}
    </ul>
    <div className="mt-4 space-y-1 border-t border-neutral-200 pt-3 text-sm">
      <div className="flex justify-between font-medium">
        <span>Sous-total articles :</span>
        <span>{formatCurrency(formatAmount, itemsSubtotal)}</span>
      </div>
      <div className="flex justify-between">
        <span>Livraison :</span>
        <span>{formatCurrency(formatAmount, shippingTotal)}</span>
      </div>
    </div>
  </>
);

export const OrderItemsList = memo(OrderItemsListComponent);
