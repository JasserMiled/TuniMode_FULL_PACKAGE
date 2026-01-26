type SellerTotalsProps = {
  subtotal: number;
  shipping: number;
  total: number;
};

const SellerTotals = ({
  subtotal,
  shipping,
  total,
}: SellerTotalsProps) => (
  <div className="text-right text-sm space-y-1">
    <p>Sous-total : {subtotal.toFixed(2)} TND</p>
    <p>Livraison : {shipping.toFixed(2)} TND</p>
    <p className="font-semibold">
      Total vendeur : {total.toFixed(2)} TND
    </p>
  </div>
);

export default SellerTotals;
