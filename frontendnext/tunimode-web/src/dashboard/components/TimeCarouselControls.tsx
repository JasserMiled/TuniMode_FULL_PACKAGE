"use client";

import { DashboardPeriod } from "../services/dashboardTypes";

const formatRangeLabel = (period: DashboardPeriod, referenceDate: Date) => {
  if (period === "day") {
    return new Intl.DateTimeFormat("fr-FR", {
      month: "long",
      year: "numeric",
    }).format(referenceDate);
  }

  if (period === "month") {
    return referenceDate.getFullYear().toString();
  }

  if (period === "year") {
    const endYear = referenceDate.getFullYear();
    const startYear = endYear - 4;
    return `${startYear} - ${endYear}`;
  }

  return "Toute la période";
};

type TimeCarouselControlsProps = {
  period: DashboardPeriod;
  referenceDate: Date;
  onNavigate: (direction: "previous" | "next") => void;
};

export default function TimeCarouselControls({
  period,
  referenceDate,
  onNavigate,
}: TimeCarouselControlsProps) {
  if (period === "all") {
    return null;
  }

  return (
    <div className="flex items-center gap-2 text-sm text-neutral-600">
      <button
        type="button"
        onClick={() => onNavigate("previous")}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 text-neutral-600 hover:bg-neutral-100"
        aria-label="Période précédente"
      >
        ‹
      </button>
      <span className="min-w-[120px] text-center font-semibold text-neutral-700">
        {formatRangeLabel(period, referenceDate)}
      </span>
      <button
        type="button"
        onClick={() => onNavigate("next")}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 text-neutral-600 hover:bg-neutral-100"
        aria-label="Période suivante"
      >
        ›
      </button>
    </div>
  );
}
