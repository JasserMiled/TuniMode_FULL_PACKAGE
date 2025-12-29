"use client";

import { memo } from "react";
import { MdSearch } from "react-icons/md";

import SegmentedSearchFiltersButton from "@/src/components/SegmentedSearchFiltersButton";

type DesktopSearchBarProps = {
  query: string;
  onQueryChange: (value: string) => void;
  onSearch: () => void;
  onOpenFilters: () => void;
};

function DesktopSearchBar({
  query,
  onQueryChange,
  onSearch,
  onOpenFilters,
}: DesktopSearchBarProps) {
  return (
    <div className="flex items-stretch h-8">
      <div className="relative flex items-center bg-white rounded-l-sm overflow-hidden h-full focus-within:ring-1 focus-within:ring-[#5A1620]">
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && onSearch()}
          placeholder="Recherche…"
          className="h-full w-[360px] pl-3 pr-14 text-sm text-black outline-none"
        />

        <button
          type="button"
          onClick={onSearch}
          className="absolute right-0 top-0 h-full w-10 flex items-center justify-center text-[#5A1620] hover:bg-[#FAF6F4] transition cursor-pointer"
          aria-label="Rechercher"
        >
          <MdSearch className="text-lg" />
        </button>
      </div>

      <SegmentedSearchFiltersButton onOpenFilters={onOpenFilters} />
    </div>
  );
}

export default memo(DesktopSearchBar);
