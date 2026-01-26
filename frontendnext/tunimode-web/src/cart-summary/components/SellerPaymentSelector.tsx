import type { PaymentMode } from "@/src/cart-summary/domain/types";

type SellerPaymentSelectorProps = {
  sellerId: number;
  paymentInPerson: boolean;
  paymentOnline: boolean;
  resolvedPaymentMode?: PaymentMode;
  onSelect: (mode: PaymentMode) => void;
};

const SellerPaymentSelector = ({
  sellerId,
  paymentInPerson,
  paymentOnline,
  resolvedPaymentMode,
  onSelect,
}: SellerPaymentSelectorProps) => (
  <div className="text-sm space-y-2">
    <p className="font-medium">Mode de paiement</p>
    {paymentInPerson || paymentOnline ? (
      <div className="flex flex-col gap-2">
        {paymentInPerson && (
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name={`payment-${sellerId}`}
              value="main_propre"
              className="h-4 w-4 accent-[#660033]"
              checked={resolvedPaymentMode === "main_propre"}
              onChange={() => onSelect("main_propre")}
            />
            Paiement en main propre
          </label>
        )}
        {paymentOnline && (
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name={`payment-${sellerId}`}
              value="en_ligne"
              className="h-4 w-4 accent-[#660033]"
              checked={resolvedPaymentMode === "en_ligne"}
              onChange={() => onSelect("en_ligne")}
            />
            Paiement en ligne
          </label>
        )}
      </div>
    ) : (
      <p className="text-red-600">
        Aucun mode de paiement disponible pour ce vendeur.
      </p>
    )}
  </div>
);

export default SellerPaymentSelector;
