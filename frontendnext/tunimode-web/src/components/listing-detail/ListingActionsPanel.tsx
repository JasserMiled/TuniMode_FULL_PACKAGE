import React from "react";
import Button from "@/src/components/Button";
import AddToCartButton from "@/src/cart/components/AddToCart/AddToCartButton";
import { User } from "@/src/models/User";
import { Listing } from "@/src/models/Listing";
import { sanitizeText } from "@/src/utils/sanitize";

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
  availableColors: string[];
  onSelectSize: (size: string | null) => void;
  onSelectColor: (color: string | null) => void;
};

const normalizeOption = (value: string | null | undefined) => {
  if (value === null || value === undefined) return null;
  const normalized = String(value).trim().toLowerCase();
  return normalized.length ? normalized : null;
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
  availableColors,
  onSelectSize,
  onSelectColor,
}: ListingActionsPanelProps) {
  const sizeOptions = listing.sizes ?? [];
  const colorOptions = listing.colors ?? [];
  const isVariantRequired = Boolean(listing.variants?.length);
  const hasValidVariant = !isVariantRequired || Boolean(selectedVariantId);

  const isColorAvailable = (color: string) =>
    availableColors.some(
      (available) => normalizeOption(available) === normalizeOption(color)
    );

  return (
    <>
      {actionError && <p className="text-red-600 text-sm">{actionError}</p>}

      {!isOwner && (sizeOptions.length > 0 || colorOptions.length > 0) && (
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
                      className={`px-3 py-2 rounded-lg border text-sm font-medium transition cursor-pointer ${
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
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium text-neutral-700">
                Couleur
              </legend>
              <div className="flex flex-wrap gap-2">
                {colorOptions.map((color) => {
                  const sanitizedColor = sanitizeText(color);
                  const inputId = `color-${color}-${listing.id}`;
                  const isAvailable = isColorAvailable(color);
                  return (
                    <label
                      key={inputId}
                      htmlFor={inputId}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition ${
                        selectedColor === color
                          ? "border-neutral-900 bg-neutral-900 text-white"
                          : "border-neutral-300 bg-white text-neutral-700"
                      } ${
                        isAvailable
                          ? "cursor-pointer hover:border-neutral-400"
                          : "cursor-not-allowed opacity-40"
                      }`}
                    >
                      <input
                        id={inputId}
                        type="radio"
                        name={`color-${listing.id}`}
                        className="sr-only"
                        checked={selectedColor === color}
                        onChange={() => onSelectColor(color)}
                        disabled={!isAvailable}
                      />
                      <span
                        aria-hidden="true"
                        className="h-4 w-4 rounded-full border border-neutral-300"
                        style={{ backgroundColor: color }}
                      />
                      <span>{sanitizedColor || color}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}

          {!hasValidVariant && (
            <p className="text-xs text-neutral-500">
              Sélectionnez une taille et une couleur pour continuer.
            </p>
          )}
        </div>
      )}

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
          <div className={hasValidVariant ? "" : "pointer-events-none opacity-60"}>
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
