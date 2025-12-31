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
    variant="black"
    onClick={onClick}
    disabled={disabled}
    className="
      w-full py-3
      bg-[#0B6B2E] hover:bg-[#095724]
      text-white
    "
  >
    {isSubmitting ? "Ajout..." : "Ajouter au panier"}
  </Button>
);
