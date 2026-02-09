import React from "react";
import Button from "@/src/components/Button";
import AddToCartButton from "@/src/cart/components/AddToCart/AddToCartButton";
import { User } from "@/src/models/User";
import { Listing } from "@/src/models/Listing";
import { sanitizeText } from "@/src/utils/sanitize";
import ColorSelector from "@/src/components/colors/ColorSelector";
import { sanitizeColorOptions } from "@/src/domain/colorOptions";

export type ListingActionsPanelProps = {
  listing: Listing;
  currentUser: User | null;
  isOwner: boolean;
  isSeller: boolean;
  isListingCommandable: boolean;
  orderButtonDisabled: boolean;
  canShowOfferButton: boolean;
  isDeleting: boolean;
  isPermanentDeleting: boolean;
  isRepublishing: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onPermanentDelete: () => void;
  onRepublish: () => void;
  onOrder: () => void;
  onOffer: () => void;
  actionError: string | null;
  selectedVariantId: number | null;
  selectedSize: string | null;
  selectedColor: string | null;
  availableColors: Listing["colors"];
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
  isPermanentDeleting,
  isRepublishing,
  onEdit,
  onDelete,
  onPermanentDelete,
  onRepublish,
  onOrder,
  onOffer,
  actionError,
  selectedVariantId,
  selectedSize,
  selectedColor,
  availableColors,
  onSelectSize,
  onSelectColor,
}: ListingActionsPanelProps) {
  const sizeOptions = listing.sizes ?? [];
  const colorOptions = listing.colors ?? [];
  const colorOptionsSanitized = sanitizeColorOptions(colorOptions);
  const availableColorIds = new Set(availableColors.map((color) => color.id));
  const colorOptionsWithAvailability = colorOptionsSanitized.map((option) => ({
    ...option,
    available: availableColorIds.has(Number(option.raw)),
  }));
  const isVariantRequired = Boolean(listing.variants?.length);
  const hasValidVariant = !isVariantRequired || Boolean(selectedVariantId);
  const isDeleted = listing.status === "deleted";
  return (
    <>
      {actionError && <p className="text-red-600 text-sm">{actionError}</p>}

      {(sizeOptions.length > 0 || colorOptions.length > 0) && (
        <div className="space-y-4">
          {sizeOptions.length > 0 && (
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium text-neutral-700">
                Taille
              </legend>
              <div className="flex flex-wrap gap-2">
                {sizeOptions.map((size) => {
                  const sanitizedSize = sanitizeText(size);
                  const inputId = `size-${size}-${listing.id}`;
                  return (
                    <label
                      key={inputId}
                      htmlFor={inputId}
                      className={`px-2 py-1 rounded-lg border text-sm font-medium transition cursor-pointer ${
                        selectedSize === size
                          ? "border-neutral-900 bg-neutral-900 text-white"
                          : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-400"
                      }`}
                    >
                      <input
                        id={inputId}
                        type="radio"
                        name={`size-${listing.id}`}
                        className="sr-only"
                        checked={selectedSize === size}
                        onChange={() => onSelectSize(size)}
                      />
                      {sanitizedSize || size}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}

          {colorOptions.length > 0 && (
            <ColorSelector
              label="Couleur"
              name={`color-${listing.id}`}
              options={colorOptionsWithAvailability}
              selected={selectedColor}
              onSelect={(value) => onSelectColor(value)}
            />
          )}

          {!hasValidVariant && (
            <p className="text-xs text-neutral-500">
              Sélectionnez une taille et une couleur pour continuer.
            </p>
          )}
        </div>
      )}

      {isOwner ? (
        isDeleted ? (
          <div className="flex flex-col gap-3 mt-5">
            <Button
              size="md"
              onClick={onRepublish}
              disabled={isRepublishing}
              className="
                w-full py-3
                !bg-[#660033] hover:!bg-[#520026]
                !text-white
              "
            >
              {isRepublishing ? "Republication..." : "Republier l'annonce"}
            </Button>
            <Button
              size="md"
              variant="error"
              onClick={onPermanentDelete}
              disabled={isPermanentDeleting}
              className="w-full py-3"
            >
              {isPermanentDeleting ? "Suppression..." : "Supprimer définitivement"}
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
              {isDeleting ? "Suspendre ..." : "Mettre en pause"}
            </Button>

            <Button
              size="md"
              variant="error"
              onClick={onPermanentDelete}
              disabled={isPermanentDeleting}
              className="w-full py-3"
            >
              {isPermanentDeleting ? "Suppression..." : "Supprimer définitivement"}
            </Button>
          </div>
        )
      ) : (
        <div className="flex flex-col gap-3 mt-5">
          <div className={hasValidVariant ? "" : "pointer-events-none opacity-60"}>
            <AddToCartButton
              sellerId={listing.sellerId}
              variantId={selectedVariantId}
              currentUser={currentUser}
              sizes={listing.sizes}
              colors={colorOptions}
              selectedSize={selectedSize}
              selectedColor={selectedColor}
              onSelectSize={onSelectSize}
              onSelectColor={onSelectColor}
            />
          </div>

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
              : "Acheter maintenant"}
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
