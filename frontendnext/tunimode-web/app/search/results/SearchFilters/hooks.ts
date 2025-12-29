"use client";

import { useCallback, useState } from "react";
import type { FilterPillKey } from "../domain/filters";

export const useFilterDropdown = () => {
  const [activeDropdown, setActiveDropdown] = useState<FilterPillKey | null>(null);

  const toggleDropdown = useCallback((key: FilterPillKey) => {
    setActiveDropdown((current) => (current === key ? null : key));
  }, []);

  const closeDropdown = useCallback(() => {
    setActiveDropdown(null);
  }, []);

  return {
    activeDropdown,
    toggleDropdown,
    closeDropdown,
  };
};
