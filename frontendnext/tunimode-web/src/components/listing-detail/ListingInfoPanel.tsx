import React from "react";

type ListingInfoPanelProps = {
  title: string;
  price: number;
  deliveryPrice: number;
  deliveryAvailable: boolean;
  reference: string;
  condition: string;
  sizes: string;
  colors: string;
  gender: string;
  city: string;
  description: string;
  hasDescription: boolean;
  showFullDescription: boolean;
  onToggleDescription: () => void;
};

export default function ListingInfoPanel({
  title,
  price,
  deliveryPrice,
  deliveryAvailable,
  reference,
  condition,
  sizes,
  colors,
  gender,
  city,
  description,
  hasDescription,
  showFullDescription,
  onToggleDescription,
}: ListingInfoPanelProps) {
  const deliveryLabel = deliveryAvailable
    ? deliveryPrice === 0
      ? "Free delivery"
      : `${deliveryPrice} DT`
    : "Livraison indisponible";

  return (
    <>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="text-[#660033] font-semibold text-2xl">{price} DT</p>
      <p className="text-sm text-gray-600">
        Prix livraison : <span className="font-medium">{deliveryLabel}</span>
      </p>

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
