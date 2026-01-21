import React from "react";

type ListingInfoPanelProps = {
  title: string;
  price: number;
  reference: string;
  condition: string;
  sizes: string;
  colors: string;
  gender: string;
  city: string;
  description: string;
  hasDescription: boolean;
  showFullDescription: boolean;
  shippingEnabled: boolean;
  shippingPrice: number | null;
  freeShippingThreshold: number | null;
  onToggleDescription: () => void;
};

export default function ListingInfoPanel({
  title,
  price,
  reference,
  condition,
  sizes,
  colors,
  gender,
  city,
  description,
  hasDescription,
  showFullDescription,
  shippingEnabled,
  shippingPrice,
  freeShippingThreshold,
  onToggleDescription,
}: ListingInfoPanelProps) {
  const resolvedShippingPrice =
    shippingPrice !== null && shippingPrice !== undefined ? shippingPrice : 0;
  const showFreeShippingThreshold =
    resolvedShippingPrice !== 0 && Boolean(freeShippingThreshold);

  return (
    <>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="text-[#660033] font-semibold text-2xl">{price} DT</p>

      <div className="bg-gray-60 rounded-xl p-5  border border-gray-200 space-y-2 text-sm">
        <p className="flex justify-between">
          <span>Référence</span>
          <span>{reference || "—"}</span>
        </p>
        <p className="flex justify-between">
          <span>État</span>
          <span>{condition || "—"}</span>
        </p>
        <p className="flex justify-between">
          <span>Tailles</span>
          <span>{sizes || "—"}</span>
        </p>
        <p className="flex justify-between">
          <span>Couleurs</span>
          <span>{colors || "—"}</span>
        </p>
        <p className="flex justify-between">
          <span>Genre</span>
          <span>{gender || "—"}</span>
        </p>
        <p className="flex justify-between">
          <span>Ville</span>
          <span>{city || "—"}</span>
        </p>
        {shippingEnabled && (
          <>
            <p className="flex justify-between">
              <span>Livraison</span>
              <span>
                {resolvedShippingPrice === 0
                  ? "Livraison gratuit"
                  : `${resolvedShippingPrice} DT`}
              </span>
            </p>
            {showFreeShippingThreshold && (
              <p className="flex justify-between text-xs text-neutral-500">
                <span>Livraison gratuite dès</span>
                <span>{freeShippingThreshold} DT</span>
              </p>
            )}
          </>
        )}
      </div>

      <div>
        <h3 className="font-semibold mb-1">Description</h3>

        <p
          className={`text-neutral-700 whitespace-pre-line break-words transition-all ${
            showFullDescription ? "" : "line-clamp-2"
          }`}
        >
          {description}
        </p>

        {hasDescription && (
          <button
            onClick={onToggleDescription}
            className="text-[#660033] font-bold mt-1 hover:underline"
          >
            {showFullDescription ? "Voir moins" : "Voir plus"}
          </button>
        )}
      </div>
    </>
  );
}
