"use client";

import { memo } from "react";

import QuickFiltersDialog from "@/src/filters/quick/QuickFiltersDialog";
import type { QuickFiltersSelection } from "@/src/filters/quick/domain/quickFilters";

type FiltersModalProps = {
  open: boolean;
  onClose: () => void;
  lastFilters: QuickFiltersSelection;
  onApply: (selection: QuickFiltersSelection) => void;
  onReset: () => void;
};

function FiltersModal({
  open,
  onClose,
  lastFilters,
  onApply,
  onReset,
}: FiltersModalProps) {
  return (
    <QuickFiltersDialog
      open={open}
      onClose={onClose}
      initialSelection={lastFilters}
      onApply={onApply}
      onReset={onReset}
    />
  );
}

export default memo(FiltersModal);
