import ListingCard from "@/src/components/ListingCard";
import ColorBadge from "@/src/components/colors/ColorBadge";
import type { CartItem } from "@/src/models/CartItem";

type SellerItemsListProps = {
  items: CartItem[];
};

const SellerItemsList = ({ items }: SellerItemsListProps) => (
  <>
    {items.map((item) => (
      <div
        key={item.variantId}
        className="flex items-start gap-4 border-b pb-3 last:border-b-0"
      >
        <div className="w-[90px] shrink-0">
          <ListingCard listing={item.product} miniature />
        </div>

        <div className="flex-1">
          <p className="font-medium">{item.product.title}</p>
          <p className="text-sm text-gray-600">
            Quantité : {item.quantity}
          </p>

          {(item.variant?.color || item.variant?.size) && (
            <div className="flex items-center gap-3 text-sm">
              {item.variant?.color && (
                <ColorBadge color={item.variant.color} />
              )}
              {item.variant?.size && (
                <span>Taille : {item.variant.size}</span>
              )}
            </div>
          )}
        </div>

        <div className="text-right text-sm font-semibold">
          {(item.price * item.quantity).toFixed(2)} TND
        </div>
      </div>
    ))}
  </>
);

export default SellerItemsList;
