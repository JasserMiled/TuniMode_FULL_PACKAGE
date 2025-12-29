"use client";

import { memo } from "react";

type OfferHeaderProps = {
  title: string;
  statusLabel: string;
  statusColorClass: string;
};

function OfferHeader({ title, statusLabel, statusColorClass }: OfferHeaderProps) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <p className="font-semibold">{title}</p>
      <span
        className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColorClass}`}
      >
        {statusLabel}
      </span>
      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
        Offre
      </span>
    </div>
  );
}

export default memo(OfferHeader);
