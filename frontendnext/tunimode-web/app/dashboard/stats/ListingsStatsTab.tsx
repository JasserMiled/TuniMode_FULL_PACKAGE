"use client";

import { useMemo } from "react";
import ListingCard from "@/src/components/ListingCard";
import { ListingStats } from "@/src/models/SellerStats";
import {
  STATUS_COLORS,
  formatDate,
  formatStatus,
  getListingStatusInfo,
  paginate,
} from "./utilsStats";

type Props = {
  listings: ListingStats[];
  page: number;
  pageSize: number;
  sortBy: "date" | "orders" | "status";
  sortDir: "asc" | "desc";
};

export default function ListingsStatsTab({
  listings,
  page,
  pageSize,
  sortBy,
  sortDir,
}: Props) {
  const sortedListings = useMemo(() => {
    const direction = sortDir === "asc" ? 1 : -1;

    return [...listings].sort((a, b) => {
      if (sortBy === "orders") {
        return direction * (a.totalOrders - b.totalOrders);
      }
      if (sortBy === "status") {
        return direction * a.status.localeCompare(b.status);
      }
      const da = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const db = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return direction * (da - db);
    });
  }, [listings, sortBy, sortDir]);

  const paginated = paginate(sortedListings, page, pageSize);

  if (sortedListings.length === 0) {
    return (
      <div className="p-6 bg-white rounded-xl border border-dashed text-neutral-600">
        Vous n&apos;avez pas encore d&apos;annonce à analyser.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {paginated.map((listing) => {
        const statusInfo = getListingStatusInfo(listing);

        return (
          <article
            key={listing.id}
            className="bg-white rounded-xl border border-neutral-200 shadow-sm p-4"
          >
            {/* MAIN LAYOUT */}
            <div className="flex items-center gap-4">
              {/* LISTING CARD — LEFT, CENTERED */}
<div className="shrink-0 w-[100px]">
  <ListingCard listing={listing.listing} compact />
</div>

              {/* CONTENT — RIGHT */}
              <div className="flex-1 space-y-2">
                {/* TITLE + BADGE */}
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-lg leading-tight">
                    {listing.title}
                  </h3>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusInfo.classes}`}
                  >
                    {statusInfo.label}
                  </span>
                </div>

                {/* DATE */}
                <p className="text-sm text-neutral-500">
                  Publiée le {formatDate(listing.createdAt)}
                </p>

                {/* TOTAL ORDERS */}
                <div className="text-sm">
                  <span className="text-neutral-500">Commandes :</span>{" "}
                  <span className="font-semibold text-primary">
                    {listing.totalOrders}
                  </span>
                </div>

                {/* ORDERS BY STATUS */}
                <div className="flex flex-wrap gap-2">
                  {Object.entries(listing.ordersByStatus).length === 0 && (
                    <span className="text-neutral-500 text-sm">
                      Aucune commande pour l&apos;instant.
                    </span>
                  )}

                  {Object.entries(listing.ordersByStatus)
                    .sort(([, a], [, b]) => b - a)
                    .map(([status, count]) => (
                      <span
                        key={status}
                        className="px-2 py-1 text-xs rounded-full border"
                        style={{
                          borderColor: STATUS_COLORS[status] ?? "#e5e7eb",
                          backgroundColor: `${STATUS_COLORS[status] ?? "#e5e7eb"}1a`,
                          color: STATUS_COLORS[status] ?? "#374151",
                        }}
                      >
                        {formatStatus(status)} · {count}
                      </span>
                    ))}
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
