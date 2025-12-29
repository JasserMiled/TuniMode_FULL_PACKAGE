"use client";

import { memo } from "react";
import CategoryTreePicker from "@/src/components/CategoryTreePicker";

type CategoryFilterProps = {
  value: number | null;
  onChange: (value: number | null) => void;
};

const CategoryFilter = ({ value, onChange }: CategoryFilterProps) => {
  return (
    <CategoryTreePicker
      value={value}
      onChange={onChange}
      placeholder="Toutes les catégories"
    />
  );
};

export default memo(CategoryFilter);
