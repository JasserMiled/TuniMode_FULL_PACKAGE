"use client";

import CategoryTreePicker from "@/src/components/CategoryTreePicker";

type CategorySectionProps = {
  categoryId: number | null;
  onChange: (value: number | null) => void;
};

export default function CategorySection({ categoryId, onChange }: CategorySectionProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-neutral-700">Catégorie</label>
      <CategoryTreePicker
        value={categoryId}
        onChange={onChange}
        placeholder="Choisir une catégorie"
      />
      {!categoryId && (
        <p className="text-xs text-neutral-500">
          Veuillez sélectionner une catégorie
        </p>
      )}
    </div>
  );
}
