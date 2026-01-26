"use client";

import ListingCard from "@/src/components/ListingCard";
import { ListingStats } from "@/src/models/SellerStats";
import EmptyState from "../../components/EmptyState";
import Pagination from "../../components/Pagination";
import FavoritesBadge from "../../components/FavoritesBadge";
import {
  STATUS_COLORS,
  formatDate,
  formatStatus,
  getListingStatusInfo,
  normalizeStatusKey,
} from "../../utils/utilsStats";

type SortKey = "date" | "orders" | "status";

type SortDir = "asc" | "desc";

type Props = {
  listings: ListingStats[];
  total: number;
  page: number;
  totalPages: number;
  rangeStart: number;
  rangeEnd: number;
  sortBy: SortKey;
  sortDir: SortDir;
  onSortByChange: (value: SortKey) => void;
  onSortDirChange: (value: SortDir) => void;
  onPageChange: (page: number) => void;
  onListingClick: (listing: ListingStats) => void;
};

const ONGOING_STATUSES = new Set([
  "pending",
  "confirmed",
  "ready_for_pickup",
  "shipped",
  "picked_up",
  "delivered",
  "received",
]);

const GROUP_LABELS: Record<string, string> = {
  ongoing: "On going",
  completed: "Completed",
  returned: "Returned",
  refused: "Refused",
  cancelled: "Cancelled",
};

const GROUP_COLORS: Record<string, string> = {
  ongoing: "#9F5F80",
  completed: STATUS_COLORS.completed ?? "#5A0F1B",
  returned: STATUS_COLORS.returned ?? "#F2A65A",
  refused: "#9D0208",
  cancelled: STATUS_COLORS.cancelled ?? "#9D0208",
};

const getGroupedOrderStatuses = (
  ordersByStatus: Record<string, number> = {}
) => {
  const normalizedCounts = Object.entries(ordersByStatus).reduce<
    Record<string, number>
  >((acc, [status, count]) => {
    const key = normalizeStatusKey(status);
    acc[key] = (acc[key] ?? 0) + count;
    return acc;
  }, {});

  const ongoing = Array.from(ONGOING_STATUSES).reduce(
    (sum, status) => sum + (normalizedCounts[status] ?? 0),
    0
  );

  const grouped = [
    { key: "ongoing", count: ongoing },
    { key: "completed", count: normalizedCounts.completed ?? 0 },
    { key: "returned", count: normalizedCounts.returned ?? 0 },
    { key: "refused", count: normalizedCounts.refused ?? 0 },
    { key: "cancelled", count: normalizedCounts.cancelled ?? 0 },
  ];

  return grouped.filter((item) => item.count > 0);
};

export default function ListingsStatsTab({
  listings,
  total,
  page,
  totalPages,
  rangeStart,
  rangeEnd,
  sortBy,
  sortDir,
  onSortByChange,
  onSortDirChange,
  onPageChange,
  onListingClick,
}: Props) {
  if (total === 0) {
    return (
      <EmptyState message="Vous n&apos;avez pas encore d&apos;annonce à analyser." />
    );
  }

  return (
    <>
      {/* SORT CONTROLS */}
      <div className="flex flex-wrap justify-between items-center gap-3">
        <h2 className="text-lg font-semibold">Annonces</h2>
        <div className="flex items-center gap-2">
          <label className="text-sm text-neutral-600">Trier par</label>
          <select
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value as SortKey)}
            className="text-sm border rounded-md px-2 py-1 bg-white"
          >
            <option value="date">Date de publication</option>
            <option value="status">Statut</option>
            <option value="orders">Nombre de commandes</option>
          </select>
          <button
            onClick={() => onSortDirChange(sortDir === "asc" ? "desc" : "asc")}
            className="text-sm px-2 py-1 border rounded-md bg-white"
          >
            {sortDir === "asc" ? "↑" : "↓"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* CARDS */}
        {listings.map((listing) => {
          const statusInfo = getListingStatusInfo(listing);
          const groupedStatuses = getGroupedOrderStatuses(
            listing.ordersByStatus
          );

          return (
            <article
              key={listing.id}
              onClick={() => onListingClick(listing)}
              className="bg-white rounded-xl border border-neutral-200 shadow-sm p-4 cursor-pointer transition hover:shadow-md"
            >
              <div className="flex items-center gap-4">
                <div
                  className="w-[100px] shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <ListingCard listing={listing.listing} miniature  />
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-lg leading-tight">
                      {listing.title}
                    </h3>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${statusInfo.classes}`}
                    >
                      {statusInfo.label}
                    </span>
<FavoritesBadge count={listing.favoritesCount} />
                  </div>

                  <p className="text-sm text-neutral-500">
                    Publiée le {formatDate(listing.createdAt)}
                  </p>

                  <div className="text-sm">
                    <span className="text-neutral-500">Commandes :</span>{" "}
                    <span className="font-semibold">{listing.totalOrders}</span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {groupedStatuses.length === 0 && (
                      <span className="text-neutral-500 text-sm">
                        Aucune commande pour l&apos;instant.
                      </span>
                    )}

                    {groupedStatuses.map(({ key, count }) => (
                        <span
                          key={key}
                          className="px-2 py-1 text-xs rounded-full border"
                          style={{
                            borderColor: GROUP_COLORS[key] ?? "#e5e7eb",
                            backgroundColor: `${GROUP_COLORS[key] ?? "#e5e7eb"}1a`,
                            color: GROUP_COLORS[key] ?? "#374151",
                          }}
                        >
                          {GROUP_LABELS[key] ?? formatStatus(key)} · {count}
                        </span>
                      ))}
                  </div>
                </div>
              </div>
            </article>
          );
        })}

        {/* PAGINATION — enfant DIRECT de la grid */}
        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={onPageChange}
          rangeText={`Affichage ${rangeStart}-${rangeEnd} sur ${total} annonces`}
          className="md:col-span-2 flex flex-col items-center gap-3 mt-8"
          rangeTextClassName="text-sm text-neutral-600 text-center"
          navButtonClassName="px-3 py-2 rounded-lg border border-neutral-300 bg-white text-sm
                       cursor-pointer hover:bg-neutral-50
                       disabled:cursor-not-allowed disabled:opacity-50"
          pageButtonClassName="px-3 py-2 rounded-lg text-sm border cursor-pointer"
          activePageButtonClassName="bg-blue-600 border-blue-600 text-white"
          inactivePageButtonClassName="border-neutral-300 bg-white hover:bg-neutral-50"
        />
      </div>
    </>
  );
}
