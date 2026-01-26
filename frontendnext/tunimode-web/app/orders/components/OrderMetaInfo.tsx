import { Color } from "@/src/models/Color";
import UserRatingLink from "@/src/components/UserRatingLink";
import RatingStars from "@/src/components/RatingStars";
import ColorBadge from "@/src/components/colors/ColorBadge";
import { formatAmount } from "@/src/utils/formatters";

type OrderMetaInfoProps = {
  userRole?: string | null;
  sellerUserId: number | null;
  safeSellerName?: string;
  sellerReviewsCount: number;
  sellerRating: number;
  safeOrderReference: string | null;
  safeListingReference: string | null;
  formattedOrderDate: string | null;
  isOfferOrder: boolean;
  referenceTotal: number;
  proposedTotal: number;
  totalAmount: number;
  itemsTotalQuantity: number;
  receptionMode: string;
  hasMultipleItems: boolean;
  safeOrderColor: Color | null;
  safeOrderSize: string | null;
};

export const OrderMetaInfo = ({
  userRole,
  sellerUserId,
  safeSellerName,
  sellerReviewsCount,
  sellerRating,
  safeOrderReference,
  safeListingReference,
  formattedOrderDate,
  isOfferOrder,
  referenceTotal,
  proposedTotal,
  totalAmount,
  itemsTotalQuantity,
  receptionMode,
  hasMultipleItems,
  safeOrderColor,
  safeOrderSize,
}: OrderMetaInfoProps) => (
  <div className="space-y-1 text-sm text-gray-600">
    {userRole === "client" && sellerUserId && (
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-gray-600">Vendeur :</span>

        <UserRatingLink
          userId={sellerUserId}
          fallbackName={safeSellerName}
          className="font-medium text-[#036BC3]"
        />

        {sellerReviewsCount > 0 && (
          <>
            <RatingStars rating={sellerRating} size="sm" />
            <span className="text-xs text-gray-500">({sellerReviewsCount} avis)</span>
          </>
        )}
      </div>
    )}
    <p>
      Référence commande :{" "}
      <span className="font-medium text-gray-800">{safeOrderReference || "—"}</span>
    </p>
    <p>
      Référence annonce :{" "}
      <span className="font-medium text-gray-800">
        {hasMultipleItems ? "Voir articles" : safeListingReference || "—"}
      </span>
    </p>
    <p>
      Date de commande :{" "}
      <span className="font-medium text-gray-800">{formattedOrderDate || "—"}</span>
    </p>
    <p>
      Type :{" "}
      <span className="font-medium text-gray-800">
        {isOfferOrder ? "Offre" : "Classique"}
      </span>
    </p>
    <p>
      Total par défaut :{" "}
      <span className="font-medium text-gray-800">
        {formatAmount(referenceTotal)} DT
      </span>
    </p>
    {isOfferOrder && (
      <p>
        Prix proposé :{" "}
        <span className="font-medium text-gray-800">
          {formatAmount(proposedTotal)} DT
        </span>
      </p>
    )}
    <p>
      Total final :{" "}
      <span className="font-medium text-gray-800">
        {formatAmount(totalAmount)} DT
      </span>
    </p>
    <p>
      Quantité : <span className="font-medium text-gray-800">{itemsTotalQuantity}</span>
    </p>
    <p>
      Mode :{" "}
      <span className="font-medium text-gray-800">
        {receptionMode === "livraison" ? "Livraison" : "Retrait"}
      </span>
    </p>
    <div className="flex items-center gap-2">
      <span className="text-gray-600">Couleur :</span>
      {hasMultipleItems ? (
        <span className="font-medium text-gray-800">Voir articles</span>
      ) : safeOrderColor ? (
        <ColorBadge color={safeOrderColor} />
      ) : (
        <span className="font-medium text-gray-800">—</span>
      )}
    </div>
    <p>
      Taille :{" "}
      <span className="font-medium text-gray-800">
        {hasMultipleItems ? "Voir articles" : safeOrderSize || "—"}
      </span>
    </p>
  </div>
);
