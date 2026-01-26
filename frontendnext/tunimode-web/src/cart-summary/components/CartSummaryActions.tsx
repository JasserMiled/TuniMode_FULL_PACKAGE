import Link from "next/link";

type CartSummaryActionsProps = {
  onConfirm: () => void | Promise<void>;
  loading: boolean;
  hasDeliveryErrors: boolean;
  hasPaymentErrors: boolean;
};

const CartSummaryActions = ({
  onConfirm,
  loading,
  hasDeliveryErrors,
  hasPaymentErrors,
}: CartSummaryActionsProps) => (
  <div className="flex justify-between">
    <Link href="/cart" className="rounded-md border px-6 py-3 text-sm">
      Modifier la commande
    </Link>
    <button
      onClick={onConfirm}
      disabled={loading || hasDeliveryErrors || hasPaymentErrors}
      className="cursor-pointer rounded-md bg-primary px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
    >
      Confirmer la commande
    </button>
  </div>
);

export default CartSummaryActions;
