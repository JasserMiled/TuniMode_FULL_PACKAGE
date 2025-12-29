import React from "react";

type OfferModalHeaderProps = {
  onClose: () => void;
};

const OfferModalHeader: React.FC<OfferModalHeaderProps> = ({ onClose }) => (
  <div className="flex items-center justify-between px-6 py-4 border-b">
    <h3 className="text-lg font-semibold">Faire une offre</h3>
    <button
      type="button"
      onClick={onClose}
      className="text-2xl leading-none hover:text-red-600"
      aria-label="Fermer la fenêtre d'offre"
    >
      ×
    </button>
  </div>
);

export default OfferModalHeader;
