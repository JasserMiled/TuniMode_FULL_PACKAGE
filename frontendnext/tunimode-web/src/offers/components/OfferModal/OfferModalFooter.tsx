import React from "react";

type OfferModalFooterProps = {
  onClose: () => void;
  isSubmitting: boolean;
};

const OfferModalFooter: React.FC<OfferModalFooterProps> = ({
  onClose,
  isSubmitting,
}) => (
  <div className="flex justify-end gap-3 pt-2">
    <button
      type="button"
      onClick={onClose}
      className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-100"
    >
      Annuler
    </button>
    <button
      type="submit"
      disabled={isSubmitting}
      className="px-5 py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-60"
    >
      {isSubmitting ? "Validation..." : "Proposer ce prix"}
    </button>
  </div>
);

export default OfferModalFooter;
