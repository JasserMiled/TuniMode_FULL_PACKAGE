"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import AppHeader from "@/src/components/AppHeader";
import TabMenu from "@/src/components/TabMenu";
import { useAuth } from "@/src/context/AuthContext";

import { useOrdersData } from "./hooks/useOrdersData";
import { useOrdersFilters } from "./hooks/useOrdersFilters";
import { usePagination } from "./hooks/usePagination";

import { OrdersList } from "./components/OrdersList";
import { OffersList } from "./components/OffersList";
import { Pagination } from "./components/Pagination";
import { SellerOrdersFilters } from "./components/SellerOrdersFilters";
import { ClientOrdersFilters } from "./components/ClientOrdersFilters";
import { OffersFilters } from "./components/OffersFilters";
import {
  getOrderStatusLabel,
  getOrderStatusColor,
} from "./utils/orderStatus";
import {
  getOfferStatusLabel,
  getOfferStatusColor,
} from "./utils/offerStatus";
import { formatAmount, formatOrderDate } from "./utils/formatters";

import { Listing } from "@/src/models/Listing";
import { useQueries } from "@tanstack/react-query";
import {
  listingDetailQueryOptions,
} from "@/src/services/queries";
import { queryKeys } from "@/src/services/queryKeys";

const PAGE_SIZE = 10;

export default function OrdersPageContent() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const tabParam = searchParams.get("tab");
  const [activeSection, setActiveSection] = useState<"orders" | "offers">(
    tabParam === "offers" ? "offers" : "orders"
  );
const [counterValues, setCounterValues] = useState<Record<number, string>>({});
  const isSeller = user?.role === "seller";
  const isClient = user?.role === "client";
  const isSellerView = isSeller || !isClient;

  /* ---------------- DATA ---------------- */

  const {
    sellerOrders,
    clientOrders,
    offers,
    refetchOrders,
    refetchOffers,
  } = useOrdersData(user);

  const ordersByOffer = useMemo(
    () => [...sellerOrders, ...clientOrders],
    [sellerOrders, clientOrders]
  );

  /* ---------------- LISTINGS ---------------- */

  const listingIds = useMemo(
    () =>
      Array.from(
        new Set(
          ordersByOffer
            .map((o) => o.listingId)
            .filter((id): id is number => Boolean(id))
        )
      ),
    [ordersByOffer]
  );

  const listingQueries = useQueries({
    queries: listingIds.map((id) => ({
      ...listingDetailQueryOptions(id),
      queryKey: queryKeys.listing(id),
    })),
  });

  const listingsMap = useMemo(() => {
    const map: Record<number, Listing | null> = {};
    listingQueries.forEach((q, i) => {
      map[listingIds[i]] = (q.data as Listing) ?? null;
    });
    return map;
  }, [listingQueries, listingIds]);

  /* ---------------- FILTERS & SORT ---------------- */

  const {
    sellerStatusFilter,
    clientStatusFilter,
    offerStatusFilter,
    sellerReferenceFilter,
    clientReferenceFilter,
    clientSearchFilter,
    sortOption,
    setSortOption,
    setSellerStatusFilter,
    setClientStatusFilter,
    setOfferStatusFilter,
    setSellerReferenceFilter,
    setClientReferenceFilter,
    setClientSearchFilter,
    matchesSearchTerm,
    sortOrders,
    sortOffers,
  } = useOrdersFilters();

  const sellerFiltered = useMemo(
    () =>
      sortOrders(
        sellerOrders.filter(
          (o) =>
            (!sellerStatusFilter || o.status === sellerStatusFilter) &&
            matchesSearchTerm(sellerReferenceFilter, [
              o.orderReference,
              o.listingReferenceCode,
            ])
        )
      ),
    [sellerOrders, sellerStatusFilter, sellerReferenceFilter, matchesSearchTerm, sortOrders]
  );

  const clientFiltered = useMemo(
    () =>
      sortOrders(
        clientOrders.filter(
          (o) =>
            (!clientStatusFilter || o.status === clientStatusFilter) &&
            matchesSearchTerm(clientReferenceFilter, [
              o.orderReference,
              o.listingReferenceCode,
            ]) &&
            matchesSearchTerm(clientSearchFilter, [
              o.clientName,
              o.sellerName,
              o.listingTitle,
            ])
        )
      ),
    [
      clientOrders,
      clientStatusFilter,
      clientReferenceFilter,
      clientSearchFilter,
      matchesSearchTerm,
      sortOrders,
    ]
  );

  const offerFiltered = useMemo(
    () =>
      sortOffers(
        offers.filter((o) =>
          offerStatusFilter ? o.status === offerStatusFilter : true
        )
      ),
    [offers, offerStatusFilter, sortOffers]
  );

  /* ---------------- PAGINATION ---------------- */

  const activeOrders = isSellerView ? sellerFiltered : clientFiltered;

  const ordersPagination = usePagination(activeOrders, PAGE_SIZE);
  const offersPagination = usePagination(offerFiltered, PAGE_SIZE);
  
  useEffect(() => {
  ordersPagination.setPage(1);
  offersPagination.setPage(1);
}, [activeSection]);

  /* ---------------- TAB SYNC ---------------- */

  useEffect(() => {
    setActiveSection(tabParam === "offers" ? "offers" : "orders");
  }, [tabParam]);

  /* ---------------- UI ---------------- */

  return (
    <main className="bg-background min-h-screen">
      <AppHeader />

      <div className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-semibold mb-6">
          Mes commandes et offres
        </h1>

        <TabMenu
          activeKey={activeSection}
          tabs={[
            { key: "orders", label: "Commandes" },
            { key: "offers", label: "Offres" },
          ]}
          onChange={(key) => {
            const tab = key as "orders" | "offers";
            setActiveSection(tab);
            router.replace(`/orders?tab=${tab}`);
          }}
        />

        {activeSection === "orders" && (
          <>
		      {isSellerView ? (
      <SellerOrdersFilters
        sellerStatuses={[...new Set(sellerOrders.map(o => o.status))]}
        sellerStatusFilter={sellerStatusFilter}
        sellerReferenceFilter={sellerReferenceFilter}
        sortOption={sortOption}
        setSellerStatusFilter={setSellerStatusFilter}
        setSellerReferenceFilter={setSellerReferenceFilter}
        setSortOption={setSortOption}
      />
    ) : (
      <ClientOrdersFilters
        clientStatuses={[...new Set(clientOrders.map(o => o.status))]}
        clientStatusFilter={clientStatusFilter}
        sortOption={sortOption}
        setClientStatusFilter={setClientStatusFilter}
        setSortOption={setSortOption}
      />
    )}
            <OrdersList
              orders={ordersPagination.paginated}
              listingsMap={listingsMap}
              isSellerView={isSellerView}
              statusLabel={getOrderStatusLabel}
              statusColor={getOrderStatusColor}
              formatAmount={formatAmount}
              formatOrderDate={formatOrderDate}
              refetchOrders={refetchOrders}
            />

            <Pagination
              page={ordersPagination.page}
              totalPages={ordersPagination.totalPages}
              onChange={ordersPagination.setPage}
            />
          </>
        )}

        {activeSection === "offers" && (
          <>
		      <OffersFilters
      offerStatuses={[...new Set(offers.map(o => o.status))]}
      offerStatusFilter={offerStatusFilter}
      sortOption={sortOption}
      setOfferStatusFilter={setOfferStatusFilter}
      setSortOption={setSortOption}
    />
<OffersList
  offers={offersPagination.paginated}
  userId={user?.id}
  isSellerView={isSellerView}
  ordersByOffer={ordersByOffer}
  counterValues={counterValues}
  onCounterChange={(id, value) =>
    setCounterValues((prev) => ({ ...prev, [id]: value }))
  }
  offerStatusLabel={getOfferStatusLabel}
  offerStatusColor={getOfferStatusColor}
  formatAmount={formatAmount}
  refetchOrders={refetchOrders}
  refetchOffers={refetchOffers}
/>

            <Pagination
              page={offersPagination.page}
              totalPages={offersPagination.totalPages}
              onChange={offersPagination.setPage}
            />
          </>
        )}
      </div>
    </main>
  );
}
