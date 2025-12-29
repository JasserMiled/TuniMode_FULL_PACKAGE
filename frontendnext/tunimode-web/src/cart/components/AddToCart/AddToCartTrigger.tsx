"use client";

import Button from "@/src/components/Button";

type AddToCartTriggerProps = {
  onClick: () => void;
  disabled: boolean;
  isSubmitting: boolean;
};

export const AddToCartTrigger = ({
  onClick,
  disabled,
  isSubmitting,
}: AddToCartTriggerProps) => (
  <Button
    size="md"
    onClick={onClick}
    disabled={disabled}
    className="
      w-full py-3
      !bg-[#0B6B2E] hover:!bg-[#095724]
      !text-white
    "
    style={{ opacity: disabled ? 0.6 : 1 }}
  >
    {isSubmitting ? "Ajout..." : "Ajouter au panier"}
  </Button>
);
