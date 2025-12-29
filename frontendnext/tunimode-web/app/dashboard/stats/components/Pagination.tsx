"use client";

type PaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  rangeText?: string;
  className?: string;
  rangeTextClassName?: string;
  navButtonClassName?: string;
  pageButtonClassName?: string;
  activePageButtonClassName?: string;
  inactivePageButtonClassName?: string;
};

const getPageNumbers = (current: number, total: number) => {
  const maxButtons = 5;
  if (total <= 1) return [];

  let start = Math.max(1, current - Math.floor(maxButtons / 2));
  const end = Math.min(total, start + maxButtons - 1);

  if (end - start < maxButtons - 1) {
    start = Math.max(1, end - maxButtons + 1);
  }

  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
};

export default function Pagination({
  page,
  totalPages,
  onPageChange,
  rangeText,
  className,
  rangeTextClassName,
  navButtonClassName,
  pageButtonClassName,
  activePageButtonClassName,
  inactivePageButtonClassName,
}: PaginationProps) {
  const pages = getPageNumbers(page, totalPages);

  if (totalPages <= 1) {
    return null;
  }

  return (
    <div className={className}>
      {rangeText && <p className={rangeTextClassName}>{rangeText}</p>}

      <div className="flex items-center gap-2">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          className={navButtonClassName}
        >
          Précédent
        </button>

        {pages.map((p) => (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={`${pageButtonClassName} ${
              p === page
                ? activePageButtonClassName
                : inactivePageButtonClassName
            }`}
          >
            {p}
          </button>
        ))}

        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages}
          className={navButtonClassName}
        >
          Suivant
        </button>
      </div>
    </div>
  );
}
