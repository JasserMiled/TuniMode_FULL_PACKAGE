"use client";

import ListingCard from "@/src/components/ListingCard";
import { ListingStats } from "@/src/models/SellerStats";
import EmptyState from "../../components/EmptyState";
import Pagination from "../../components/Pagination";
import {
  STATUS_COLORS,
  formatDate,
  formatStatus,
  getListingStatusInfo,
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
                    <span className="ml-auto px-2 py-1 rounded-full text-xs font-medium border border-red-200 bg-red-50 text-red-600">
                      Favoris · {listing.favoritesCount}
                    </span>
                  </div>

                  <p className="text-sm text-neutral-500">
                    Publiée le {formatDate(listing.createdAt)}
                  </p>

                  <div className="text-sm">
                    <span className="text-neutral-500">Commandes :</span>{" "}
                    <span className="font-semibold">{listing.totalOrders}</span>
                  </div>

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
