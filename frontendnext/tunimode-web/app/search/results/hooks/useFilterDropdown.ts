import { useState, useEffect, useRef } from "react";
import type { FilterPillKey } from "../domain/filters";

export function useFilterDropdown() {
  const [activeDropdown, setActiveDropdown] = useState<FilterPillKey | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const toggleDropdown = (key: FilterPillKey) => {
    setActiveDropdown((current) => (current === key ? null : key));
  };

  const closeDropdown = () => {
    setActiveDropdown(null);
  };

  // Fermer le dropdown quand on clique ailleurs
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (!dropdownRef.current) return;

      // clic dans le menu → ne rien faire
      if (dropdownRef.current.contains(e.target as Node)) return;

      // clic ailleurs → fermer
      setActiveDropdown(null);
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return {
    activeDropdown,
    toggleDropdown,
    closeDropdown,
    dropdownRef,
  };
}
