import type { DeliveryMode } from "@/src/cart-summary/domain/types";

type SellerDeliveryInfoProps = {
  mode?: DeliveryMode;
  address?: string;
  phone?: string;
};

const SellerDeliveryInfo = ({
  mode,
  address,
  phone,
}: SellerDeliveryInfoProps) => (
  <div className="text-sm space-y-1">
    <p>
      Mode de livraison : {mode === "livraison" ? "Livraison" : "Retrait"}
    </p>

    {mode === "livraison" && (
      <>
        <p>Adresse : {address}</p>
        <p>Téléphone : {phone}</p>
      </>
    )}
  </div>
);

export default SellerDeliveryInfo;
