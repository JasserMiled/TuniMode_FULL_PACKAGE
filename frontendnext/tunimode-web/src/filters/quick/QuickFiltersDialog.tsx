"use client";

import { useEffect } from "react";

import QuickFiltersFooter from "@/src/filters/quick/QuickFiltersFooter";
import QuickFiltersForm from "@/src/filters/quick/QuickFiltersForm";
import QuickFiltersHeader from "@/src/filters/quick/QuickFiltersHeader";
import { normalizeSelection } from "@/src/filters/quick/domain/quickFilters";
import type { QuickFiltersSelection } from "@/src/filters/quick/domain/quickFilters";
import { useQuickFiltersEffects } from "@/src/filters/quick/hooks/useQuickFiltersEffects";
import { useQuickFiltersForm } from "@/src/filters/quick/hooks/useQuickFiltersForm";
import { useQuickFiltersLookups } from "@/src/filters/quick/hooks/useQuickFiltersLookups";
import { useQuickFiltersValidation } from "@/src/filters/quick/hooks/useQuickFiltersValidation";

type QuickFiltersDialogProps = {
  open: boolean;
  onClose: () => void;
  initialSelection: QuickFiltersSelection;
  onApply: (selection: QuickFiltersSelection) => void;
  onReset: () => void;
};

export default function QuickFiltersDialog({
  open,
  onClose,
  initialSelection,
  onApply,
  onReset,
}: QuickFiltersDialogProps) {
  const { values, updateField, reset } = useQuickFiltersForm(
    open,
    initialSelection
  );
  const { error, validate, clearError } = useQuickFiltersValidation();

  const lookups = useQuickFiltersLookups({
    open,
    categoryId: values.categoryId,
    selectedColors: values.colors,
    selectedSizes: values.sizes,
    onColorsChange: (colors) => updateField("colors", colors),
    onSizesChange: (sizes) => updateField("sizes", sizes),
  });

  useQuickFiltersEffects(open, onClose);

  useEffect(() => {
    if (open) {
      clearError();
    }
  }, [open, clearError]);

  if (!open) return null;

  const handleApply = () => {
    if (!validate(values)) return;
    const selection = normalizeSelection(values);
    onApply(selection);
    onClose();
  };

  const handleReset = () => {
    reset();
    onReset();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-end md:items-center justify-center bg-black/40 p-3 md:p-0"
      onClick={onClose}
    >
      <div
        className="w-[90vw] max-w-md md:max-w-lg bg-[#F7F7FB] rounded-xl shadow-lg flex flex-col max-h-[calc(100dvh-1.5rem)] mb-[env(safe-area-inset-bottom)]"
        onClick={(event) => event.stopPropagation()}
      >
        <QuickFiltersHeader onClose={onClose} />
        <QuickFiltersForm
          values={values}
          onChange={updateField}
          cityOptions={lookups.cityOptions}
          colorOptions={lookups.colorOptions}
          sizeOptions={lookups.sizeOptions}
          citiesLoading={lookups.citiesLoading}
          colorsLoading={lookups.colorsLoading}
          sizesLoading={lookups.sizesLoading}
          citiesError={lookups.citiesError}
          colorsError={lookups.colorsError}
          sizesError={lookups.sizesError}
          validationError={error}
        />
        <QuickFiltersFooter onApply={handleApply} onReset={handleReset} />
      </div>
    </div>
  );
}
