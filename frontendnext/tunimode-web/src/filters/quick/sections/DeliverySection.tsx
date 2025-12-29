"use client";

type DeliverySectionProps = {
  value: boolean | null;
  onChange: (value: boolean | null) => void;
};

export default function DeliverySection({
  value,
  onChange,
}: DeliverySectionProps) {
  return (
    <div>
      <p className="text-sm font-semibold mb-1">Livraison</p>
      <select
        className="w-full border border-neutral-300 rounded-md px-3 py-2 text-sm bg-white"
        value={value === null ? "" : value ? "true" : "false"}
        onChange={(event) => {
          const selected = event.target.value;
          if (!selected) {
            onChange(null);
          } else {
            onChange(selected === "true");
          }
        }}
      >
        <option value="">Tous</option>
        <option value="true">Livraison</option>
        <option value="false">Retrait</option>
      </select>
    </div>
  );
}
