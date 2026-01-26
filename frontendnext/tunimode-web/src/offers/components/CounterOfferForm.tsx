type CounterOfferFormProps = {
  canRespond: boolean;
  counterValue: string;
  onCounterValueChange: (value: string) => void;
  onCounter: () => void;
};

const CounterOfferForm = ({
  canRespond,
  counterValue,
  onCounterValueChange,
  onCounter,
}: CounterOfferFormProps) => {
  if (!canRespond) return null;

  return (
    <div className="flex flex-wrap gap-2 items-center">
      <input
        type="number"
        min="0"
        step="0.01"
        value={counterValue}
        onChange={(e) => onCounterValueChange(e.target.value)}
        placeholder="Votre contre-offre"
        className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <button
        onClick={onCounter}
        className="px-3 py-1 rounded-lg border border-blue-500 text-blue-600"
      >
        Contre-offre
      </button>
    </div>
  );
};

export default CounterOfferForm;
