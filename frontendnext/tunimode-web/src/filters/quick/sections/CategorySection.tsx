"use client";

import CategoryTreePicker from "@/src/components/CategoryTreePicker";

type CategorySectionProps = {
  value: number | null;
  onChange: (value: number | null) => void;
};

export default function CategorySection({
  value,
  onChange,
}: CategorySectionProps) {
  return (
    <section className="relative">
      <p className="text-sm font-semibold mb-1">Catégorie</p>
      <CategoryTreePicker
        value={value}
        onChange={onChange}
        placeholder="Toutes les catégories"
      />
    </section>
  );
}
