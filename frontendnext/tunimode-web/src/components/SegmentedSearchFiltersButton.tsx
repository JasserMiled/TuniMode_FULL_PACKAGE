type SegmentedSearchFiltersButtonProps = {
  onOpenFilters: () => void;
};

export default function SegmentedSearchFiltersButton({
  onOpenFilters,
}: SegmentedSearchFiltersButtonProps) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onOpenFilters}
      className="
        h-[32px]
        px-6
        flex items-center justify-center gap-2
        rounded-r-sm
        bg-[#FAF6F4]
        hover:bg-[#F1EBE8]
        text-[#5A1620]
        text-sm font-semibold
        leading-none
        transition
        border-l border-[#5A1620]
      "
    >
      {/* ICON */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="w-4 h-4 shrink-0"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L15 12.414V19a1 1 0 01-.553.894l-4 2A1 1 0 019 21v-8.586L3.293 6.707A1 1 0 013 6V4z"
        />
      </svg>

      <span>Filtres</span>
    </button>
  );
}
