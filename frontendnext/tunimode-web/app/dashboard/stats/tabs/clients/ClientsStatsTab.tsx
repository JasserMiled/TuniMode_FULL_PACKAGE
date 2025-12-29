"use client";

import { useEffect, useMemo, useState } from "react";
import ClientCard from "@/src/components/ClientCard";
import { SellerClientStat } from "@/src/models/SellerStats";
import EmptyState from "../../components/EmptyState";
import Pagination from "../../components/Pagination";
import usePagination from "../../hooks/usePagination";
import { paginateClients } from "./clients.selectors";

type Props = {
  clients: SellerClientStat[];
};

const CLIENTS_PAGE_SIZE = 6;

export default function ClientsStatsTab({ clients }: Props) {
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [clients]);

  const { totalPages, currentPage, rangeStart, rangeEnd } = usePagination({
    totalItems: clients.length,
    pageSize: CLIENTS_PAGE_SIZE,
    page,
  });

  useEffect(() => {
    if (page !== currentPage) {
      setPage(currentPage);
    }
  }, [currentPage, page]);

  const paginatedClients = useMemo(
    () => paginateClients(clients, currentPage, CLIENTS_PAGE_SIZE),
    [clients, currentPage]
  );

  if (clients.length === 0) {
    return (
      <EmptyState message="Aucune commande client pour le moment." />
    );
  }

  return (
    <div className="space-y-4">
      {/* CLIENT CARDS */}
      {paginatedClients.map((client, i) => (
        <div
          key={client.clientId ?? `${client.ordersCount}-${i}`}
          className="
            bg-white rounded-xl border shadow-sm p-4
            flex flex-col gap-3
            sm:flex-row sm:items-center sm:gap-6
          "
        >
          {/* ORDERS COUNT */}
          <div
            className="
              font-semibold text-md text-primary
              text-center sm:text-right sm:order-last
              shrink-0 min-w-[120px]
            "
          >
            {client.ordersCount} commandes
          </div>

          {/* CLIENT CARD */}
          <div className="flex-1">
            <ClientCard
              clientId={client.clientId as number}
              name={client.name}
              padding="p-4"
              avatarSize={56}
            />
          </div>
        </div>
      ))}

      {/* PAGINATION */}
      <Pagination
        page={currentPage}
        totalPages={totalPages}
        onPageChange={setPage}
        rangeText={`Affichage ${rangeStart}-${rangeEnd} sur ${clients.length} clients`}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-6"
        rangeTextClassName="text-sm text-neutral-600"
        navButtonClassName="
                px-3 py-2 rounded-lg border border-neutral-300
                bg-white text-sm
                hover:bg-neutral-50
                disabled:opacity-50 disabled:cursor-not-allowed
              "
        pageButtonClassName="
                  px-3 py-2 rounded-lg text-sm border
                "
        activePageButtonClassName="bg-[#7A1E2B] border-[#7A1E2B] text-white"
        inactivePageButtonClassName="border-neutral-300 bg-white hover:bg-neutral-50"
      />
    </div>
  );
}
