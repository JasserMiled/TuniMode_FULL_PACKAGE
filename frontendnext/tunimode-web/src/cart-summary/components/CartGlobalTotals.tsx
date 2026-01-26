type CartGlobalTotalsProps = {
  globalShipping: number;
  globalTotal: number;
};

const CartGlobalTotals = ({
  globalShipping,
  globalTotal,
}: CartGlobalTotalsProps) => (
  <div className="border-t pt-4 text-right space-y-1">
    <p className="text-sm">
      Livraison totale : {globalShipping.toFixed(2)} TND
    </p>
    <p className="text-lg font-semibold">
      TOTAL COMMANDE : {globalTotal.toFixed(2)} TND
    </p>
  </div>
);

export default CartGlobalTotals;
