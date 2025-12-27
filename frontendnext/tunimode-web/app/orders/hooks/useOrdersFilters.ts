import { useCallback, useMemo, useState } from "react";
import { Order } from "@/src/models/Order";
import { Offer } from "@/src/models/Offer";

export type SortOption =
  | "date_desc"
  | "date_asc"
  | "status_asc"
  | "status_desc";

export function useOrdersFilters() {
  const [sellerStatusFilter, setSellerStatusFilter] = useState<string | null>(null);
  const [clientStatusFilter, setClientStatusFilter] = useState<string | null>(null);
  const [offerStatusFilter, setOfferStatusFilter] = useState<string | null>(null);

  const [sellerReferenceFilter, setSellerReferenceFilter] = useState("");
  const [clientReferenceFilter, setClientReferenceFilter] = useState("");
  const [clientSearchFilter, setClientSearchFilter] = useState("");
  const [sellerModeFilter, setSellerModeFilter] = useState("");

  const [sortOption, setSortOption] = useState<SortOption>("date_desc");

  const matchesSearchTerm = useCallback(
    (term: string, values: Array<string | null | undefined>) => {
      if (!term.trim()) return true;
      const lowered = term.toLowerCase();
      return values.some((v) => v?.toLowerCase().includes(lowered));
    },
    []
  );

  const sortOrders = useCallback(
    (orders: Order[]) => {
      const sorted = [...orders];
      sorted.sort((a, b) => {
        switch (sortOption) {
          case "date_asc":
            return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          case "status_asc":
            return a.status.localeCompare(b.status);
          case "status_desc":
            return b.status.localeCompare(a.status);
          case "date_desc":
          default:
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
      });
      return sorted;
    },
    [sortOption]
  );

  const sortOffers = useCallback(
    (offers: Offer[]) => {
      const sorted = [...offers];
      sorted.sort((a, b) => {
        const aDate = new Date(a.updatedAt ?? a.createdAt ?? 0).getTime();
        const bDate = new Date(b.updatedAt ?? b.createdAt ?? 0).getTime();
        switch (sortOption) {
          case "date_asc":
            return aDate - bDate;
          case "status_asc":
            return a.status.localeCompare(b.status);
          case "status_desc":
            return b.status.localeCompare(a.status);
          case "date_desc":
          default:
            return bDate - aDate;
        }
      });
      return sorted;
    },
    [sortOption]
  );

  return {
    // state
    sellerStatusFilter,
    clientStatusFilter,
    offerStatusFilter,
    sellerReferenceFilter,
    clientReferenceFilter,
    clientSearchFilter,
    sellerModeFilter,
    sortOption,

    // setters
    setSellerStatusFilter,
    setClientStatusFilter,
    setOfferStatusFilter,
    setSellerReferenceFilter,
    setClientReferenceFilter,
    setClientSearchFilter,
    setSellerModeFilter,
    setSortOption,

    // helpers
    matchesSearchTerm,
    sortOrders,
    sortOffers,
  };
}
