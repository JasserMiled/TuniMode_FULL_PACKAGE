import React from "react";

type OrderModalHeaderProps = {
  onClose: () => void;
};

const OrderModalHeader: React.FC<OrderModalHeaderProps> = ({ onClose }) => (
  <div className="flex items-center justify-between px-6 py-4 border-b">
    <h3 className="text-lg font-semibold">Commander</h3>
    <button
      type="button"
      onClick={onClose}
      className="text-2xl leading-none hover:text-red-600"
      aria-label="Fermer la commande"
    >
      ×
    </button>
  </div>
);

export default OrderModalHeader;
