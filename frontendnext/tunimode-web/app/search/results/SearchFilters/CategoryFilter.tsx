"use client";

import { memo } from "react";
import CategoryTreePicker from "@/src/components/CategoryTreePicker";

type CategoryFilterProps = {
  value: number | null;
  onChange: (value: number | null) => void;
  autoOpen?: boolean;
};

const CategoryFilter = ({ value, onChange, autoOpen }: CategoryFilterProps) => {
  return (
    <CategoryTreePicker
      value={value}
      onChange={onChange}
      placeholder="Toutes les catégories"
      autoOpen={autoOpen}
    />
  );
};

export default memo(CategoryFilter);
