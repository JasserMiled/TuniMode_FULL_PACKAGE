"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ListingStats } from "@/src/models/SellerStats";
import usePagination from "../../hooks/usePagination";
import { paginate } from "../../utils/utilsStats";
import ListingsStatsTab from "./ListingsStatsTab";
import { sortListings } from "./listings.selectors";

type SortKey = "date" | "orders" | "status";

type SortDir = "asc" | "desc";

type Props = {
  listings: ListingStats[];
};

const LISTINGS_PAGE_SIZE = 10;

export default function ListingsContainer({ listings }: Props) {
  const router = useRouter();
  const [sortBy, setSortBy] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [listings]);

  const sortedListings = useMemo(
    () => sortListings(listings, sortBy, sortDir),
    [listings, sortBy, sortDir]
  );

  const { totalPages, currentPage, rangeStart, rangeEnd } = usePagination({
    totalItems: sortedListings.length,
    pageSize: LISTINGS_PAGE_SIZE,
    page,
  });

  useEffect(() => {
    if (page !== currentPage) {
      setPage(currentPage);
    }
  }, [currentPage, page]);

  const paginatedListings = useMemo(
    () => paginate(sortedListings, currentPage, LISTINGS_PAGE_SIZE),
    [currentPage, sortedListings]
  );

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
    <section className="space-y-4">
      <ListingsStatsTab
        listings={paginatedListings}
        total={sortedListings.length}
        page={currentPage}
        totalPages={totalPages}
        rangeStart={rangeStart}
        rangeEnd={rangeEnd}
        sortBy={sortBy}
        sortDir={sortDir}
        onSortByChange={setSortBy}
        onSortDirChange={setSortDir}
        onPageChange={setPage}
        onListingClick={handleListingClick}
      />
    </section>
  );
}
