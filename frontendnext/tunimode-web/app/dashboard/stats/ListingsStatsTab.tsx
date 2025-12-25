"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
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

  onPageChange: (page: number) => void;
};
export default function ListingsStatsTab({
  listings,
  page,
  pageSize,
  sortBy,
  sortDir,
  onPageChange, // ✅ OBLIGATOIRE
}: Props) {
  const router = useRouter();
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
const total = listings.length;
const totalPages = Math.max(1, Math.ceil(total / pageSize));

const rangeStart = total === 0 ? 0 : (page - 1) * pageSize + 1;
const rangeEnd = Math.min(rangeStart + pageSize - 1, total);

const pageNumbers = (current: number, total: number) => {
  const maxButtons = 5;
  if (total <= 1) return [];

  let start = Math.max(1, current - Math.floor(maxButtons / 2));
  const end = Math.min(total, start + maxButtons - 1);

  if (end - start < maxButtons - 1) {
    start = Math.max(1, end - maxButtons + 1);
  }

  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
};

const pages = pageNumbers(page, totalPages);
  if (sortedListings.length === 0) {
    return (
      <div className="p-6 bg-white rounded-xl border border-dashed text-neutral-600">
        Vous n&apos;avez pas encore d&apos;annonce à analyser.
      </div>
    );
  }

  const handleListingClick = (listing: ListingStats) => {
    const params = new URLSearchParams();
    params.set("listingId", String(listing.id));
    if (listing.listing.referenceCode) {
      params.set("listingRef", listing.listing.referenceCode);
    }
    params.set("listingTitle", listing.title);
    router.push(`/orders?${params.toString()}`);
  };

  return (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    {/* CARDS */}
    {paginated.map((listing) => {
      const statusInfo = getListingStatusInfo(listing);

      return (
        <article
          key={listing.id}
          onClick={() => handleListingClick(listing)}
          className="bg-white rounded-xl border border-neutral-200 shadow-sm p-4 cursor-pointer transition hover:shadow-md"
        >
          <div className="flex items-center gap-4">
            <div className="shrink-0 w-[100px]">
              <ListingCard listing={listing.listing} compact onClick={() => {}} />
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
    {totalPages > 1 && (
      <div className="md:col-span-2 flex flex-col items-center gap-3 mt-8">
        <p className="text-sm text-neutral-600 text-center">
          Affichage {rangeStart}-{rangeEnd} sur {total} annonces
        </p>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page === 1}
            className="px-3 py-2 rounded-lg border border-neutral-300 bg-white text-sm
                       cursor-pointer hover:bg-neutral-50
                       disabled:cursor-not-allowed disabled:opacity-50"
          >
            Précédent
          </button>

          {pages.map((p) => (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              className={`px-3 py-2 rounded-lg text-sm border cursor-pointer
                ${
                  p === page
                    ? "bg-blue-600 border-blue-600 text-white"
                    : "border-neutral-300 bg-white hover:bg-neutral-50"
                }`}
            >
              {p}
            </button>
          ))}

          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page === totalPages}
            className="px-3 py-2 rounded-lg border border-neutral-300 bg-white text-sm
                       cursor-pointer hover:bg-neutral-50
                       disabled:cursor-not-allowed disabled:opacity-50"
          >
            Suivant
          </button>
        </div>
      </div>
    )}
  </div>
);

}
