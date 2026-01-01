"use client";

import { memo } from "react";

type CartFooterProps = {
  hasSelection: boolean;
  loading: boolean;
  hasDeliveryErrors: boolean;
  onConfirm: () => void;
};

const CartFooter = ({
  hasSelection,
  loading,
  hasDeliveryErrors,
  onConfirm,
}: CartFooterProps) => {
  const isDisabled = !hasSelection || loading || hasDeliveryErrors;

  return (
    <div className="mt-8 flex items-center justify-between">
      <p className="text-sm text-gray-500">
        Sélectionnez les articles à commander.
      </p>
      <button
        type="button"
        onClick={onConfirm}
        disabled={isDisabled}
        className="cursor-pointer rounded-md bg-primary px-6 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        Commander
      </button>
    </div>
  );
};

export default memo(CartFooter);
