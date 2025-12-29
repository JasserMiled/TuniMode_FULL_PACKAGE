"use client";

import Button from "@/src/components/Button";

type QuickFiltersFooterProps = {
  onApply: () => void;
  onReset: () => void;
};

export default function QuickFiltersFooter({
  onApply,
  onReset,
}: QuickFiltersFooterProps) {
  return (
    <div className="px-5 pb-4 pt-2 border-t border-neutral-200 flex gap-3">
      <button
        className="w-full bg-[#660033] text-white text-sm font-semibold py-2 rounded-sm hover:bg-[#520026] transition"
        onClick={onApply}
        type="button"
      >
        Appliquer
      </button>

      <Button
        variant="secondary"
        onClick={onReset}
        className="w-full py-2 text-sm font-semibold rounded-sm border border-orange-400 text-orange-600 hover:bg-orange-50 hover:text-orange-700 transition"
      >
        Réinitialiser
      </Button>
    </div>
  );
}
