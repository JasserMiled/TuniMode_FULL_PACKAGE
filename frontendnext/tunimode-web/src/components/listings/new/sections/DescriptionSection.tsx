"use client";

type DescriptionSectionProps = {
  description: string;
  onChange: (value: string) => void;
};

export default function DescriptionSection({ description, onChange }: DescriptionSectionProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-neutral-700">Description</label>
      <textarea
        className="w-full border border-neutral-200 rounded-lg px-3 py-2 min-h-[120px]"
        value={description}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Décrivez votre produit"
        required
      />
    </div>
  );
}
