import React from "react";
import Button from "@/src/components/Button";
import AddToCartButton from "@/src/cart/components/AddToCart/AddToCartButton";
import { User } from "@/src/models/User";
import { Listing } from "@/src/models/Listing";

export type ListingActionsPanelProps = {
  listing: Listing;
  currentUser: User | null;
  isOwner: boolean;
  isSeller: boolean;
  isListingCommandable: boolean;
  orderButtonDisabled: boolean;
  canShowOfferButton: boolean;
  isDeleting: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onOrder: () => void;
  onOffer: () => void;
  actionError: string | null;
  selectedVariantId: number | null;
  selectedSize: string | null;
  selectedColor: string | null;
  onSelectSize: (size: string | null) => void;
  onSelectColor: (color: string | null) => void;
};

export default function ListingActionsPanel({
  listing,
  currentUser,
  isOwner,
  isSeller,
  isListingCommandable,
  orderButtonDisabled,
  canShowOfferButton,
  isDeleting,
  onEdit,
  onDelete,
  onOrder,
  onOffer,
  actionError,
  selectedVariantId,
  selectedSize,
  selectedColor,
  onSelectSize,
  onSelectColor,
}: ListingActionsPanelProps) {
  return (
    <>
      {actionError && <p className="text-red-600 text-sm">{actionError}</p>}

      {isOwner ? (
        listing.isDeleted ? (
          <div className="flex flex-col gap-3 mt-5">
            <Button
              size="md"
              onClick={onEdit}
              className="
                w-full py-3
                !bg-[#660033] hover:!bg-[#520026]
                !text-white
              "
            >
              Republier l'annonce
            </Button>

            <Button
              size="md"
              variant="secondary"
              onClick={onDelete}
              disabled={isDeleting}
              className="w-full py-3"
            >
              {isDeleting ? "Suppression..." : "Supprimer"}
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-3 mt-5">
            <Button
              size="md"
              onClick={onEdit}
              className="
                w-full py-3
                !bg-[#660033] hover:!bg-[#520026]
                !text-white
              "
            >
              Modifier
            </Button>

            <Button
              size="md"
              variant="secondary"
              onClick={onDelete}
              disabled={isDeleting}
              className="w-full py-3"
            >
              {isDeleting ? "Suppression..." : "Supprimer"}
            </Button>
          </div>
        )
      ) : (
        <div className="flex flex-col gap-3 mt-5">
          <AddToCartButton
            sellerId={listing.sellerId}
            variantId={selectedVariantId}
            currentUser={currentUser}
            sizes={listing.sizes}
            colors={listing.colors}
            selectedSize={selectedSize}
            selectedColor={selectedColor}
            onSelectSize={onSelectSize}
            onSelectColor={onSelectColor}
          />

          <Button
            size="md"
            onClick={onOrder}
            disabled={orderButtonDisabled}
            className="
              w-full py-3
              !bg-[#660033] hover:!bg-[#520026]
              !text-white
            "
            style={{ opacity: orderButtonDisabled ? 0.6 : 1 }}
          >
            {!isListingCommandable
              ? "Produit indisponible"
              : isSeller
              ? "Seuls les clients peuvent commander"
              : "Commander"}
          </Button>

          {canShowOfferButton && (
            <Button
              size="md"
              variant="secondary"
              onClick={onOffer}
              disabled={orderButtonDisabled}
              className="w-full py-3"
              style={{ opacity: orderButtonDisabled ? 0.6 : 1 }}
            >
              Faire une offre
            </Button>
          )}
        </div>
      )}
    </>
  );
}
