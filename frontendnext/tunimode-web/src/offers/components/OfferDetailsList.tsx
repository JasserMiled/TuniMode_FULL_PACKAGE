import type { ReactNode } from "react";

import { formatAmount } from "@/src/utils/formatters";
import OfferStatusBadge from "@/src/offers/components/OfferStatusBadge";

type OfferDetailsListProps = {
  statusLabel: string;
  statusClassName: string;
  sellerInfo?: ReactNode;
  orderReference: string;
  formattedDate: string;
  referenceTotal: number;
  proposedTotal: number;
  totalFinal: number;
  quantity: number | undefined;
  receptionModeLabel: "Livraison" | "Retrait";
  offerColor: string;
  offerSize: string;
};

const OfferDetailsList = ({
  statusLabel,
  statusClassName,
  sellerInfo,
  orderReference,
  formattedDate,
  referenceTotal,
  proposedTotal,
  totalFinal,
  quantity,
  receptionModeLabel,
  offerColor,
  offerSize,
}: OfferDetailsListProps) => (
  <div className="text-sm text-gray-700 space-y-1">
    <div>
      <span className="text-gray-600 mr-2">Statut :</span>
      <OfferStatusBadge statusLabel={statusLabel} statusClassName={statusClassName} />
      <span className="ml-3 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
        Offre
      </span>
    </div>

    {sellerInfo}

    <p>
      Référence commande :{" "}
      <span className="text-gray-800 font-medium">{orderReference}</span>
    </p>
    <p>
      Date de commande :{" "}
      <span className="text-gray-800 font-medium">{formattedDate}</span>
    </p>
    <p>
      Type : <span className="text-gray-800 font-medium">Offre</span>
    </p>
    <p>
      Total par défaut :{" "}
      <span className="text-gray-800 font-medium">
        {formatAmount(referenceTotal)} DT
      </span>
    </p>
    <p>
      Prix proposé :{" "}
      <span className="text-gray-800 font-medium">
        {formatAmount(proposedTotal)} DT
      </span>
    </p>
    <p>
      Total final :{" "}
      <span className="text-gray-800 font-medium">{formatAmount(totalFinal)} DT</span>
    </p>
    <p>
      Quantité : <span className="text-gray-800 font-medium">{quantity}</span>
    </p>
    <p>
      Mode : <span className="text-gray-800 font-medium">{receptionModeLabel}</span>
    </p>
    <p>
      Couleur : <span className="text-gray-800 font-medium">{offerColor}</span>
    </p>
    <p>
      Taille : <span className="text-gray-800 font-medium">{offerSize}</span>
    </p>
  </div>
);

export default OfferDetailsList;
