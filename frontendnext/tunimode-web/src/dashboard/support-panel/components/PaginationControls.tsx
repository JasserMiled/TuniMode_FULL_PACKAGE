type PaginationControlsProps = {
  page: number;
  totalPages: number;
  onPrevious: () => void;
  onNext: () => void;
};

export default function PaginationControls({
  page,
  totalPages,
  onPrevious,
  onNext,
}: PaginationControlsProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <button
        type="button"
        disabled={page <= 1}
        onClick={onPrevious}
        className="rounded border border-neutral-300 px-3 py-2 text-sm disabled:opacity-50"
      >
        Précédent
      </button>
      <div className="text-sm text-neutral-600">
        Page {page} / {totalPages}
      </div>
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={onNext}
        className="rounded border border-neutral-300 px-3 py-2 text-sm disabled:opacity-50"
      >
        Suivant
      </button>
    </div>
  );
}
