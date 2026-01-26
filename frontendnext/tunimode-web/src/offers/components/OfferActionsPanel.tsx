type OfferActionsPanelProps = {
  canConfirm: boolean;
  onConfirm: () => void;
  canRespond: boolean;
  onAccept: () => void;
  onReject: () => void;
};

const OfferActionsPanel = ({
  canConfirm,
  onConfirm,
  canRespond,
  onAccept,
  onReject,
}: OfferActionsPanelProps) => (
  <div className="flex flex-wrap gap-2">
    {canConfirm && (
      <button onClick={onConfirm} className="bg-emerald-600 text-white px-3 py-1 rounded-lg">
        Confirmer
      </button>
    )}

    {canRespond && (
      <>
        <button onClick={onAccept} className="bg-blue-600 text-white px-3 py-1 rounded-lg">
          Accepter
        </button>
        <button
          onClick={onReject}
          className="px-3 py-1 rounded-lg border border-red-500 text-red-600"
        >
          Refuser
        </button>
      </>
    )}
  </div>
);

export default OfferActionsPanel;
