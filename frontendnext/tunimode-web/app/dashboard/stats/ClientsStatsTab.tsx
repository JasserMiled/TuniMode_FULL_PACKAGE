"use client";

import ClientCard from "@/src/components/ClientCard";
import { SellerClientStat } from "@/src/models/SellerStats";
import { paginate } from "./utilsStats";

type Props = {
  clients: SellerClientStat[];
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
};

export default function ClientsStatsTab({
  clients,
  page,
  pageSize,
  onPageChange,
}: Props) {
  const total = clients.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const clampedPage = Math.min(Math.max(page, 1), totalPages);

  const rangeStart = total === 0 ? 0 : (clampedPage - 1) * pageSize + 1;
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

  const pages = pageNumbers(clampedPage, totalPages);
  const paginated = paginate(clients, clampedPage, pageSize);

  const goToPage = (p: number) => {
    const next = Math.min(Math.max(p, 1), totalPages);
    onPageChange(next);
  };

  if (total === 0) {
    return (
      <div className="p-6 bg-white rounded-xl border border-dashed text-neutral-600">
        Aucune commande client pour le moment.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* CLIENT CARDS */}
      {paginated.map((client, i) => (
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
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-6">
          <p className="text-sm text-neutral-600">
            Affichage {rangeStart}-{rangeEnd} sur {total} clients
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => goToPage(clampedPage - 1)}
              disabled={clampedPage === 1}
              className="
                px-3 py-2 rounded-lg border border-neutral-300
                bg-white text-sm
                hover:bg-neutral-50
                disabled:opacity-50 disabled:cursor-not-allowed
              "
            >
              Précédent
            </button>

            {pages.map((p) => (
              <button
                key={p}
                onClick={() => goToPage(p)}
                className={`
                  px-3 py-2 rounded-lg text-sm border
                  ${
                    p === clampedPage
                      ? "bg-[#7A1E2B] border-[#7A1E2B] text-white"
                      : "border-neutral-300 bg-white hover:bg-neutral-50"
                  }
                `}
              >
                {p}
              </button>
            ))}

            <button
              onClick={() => goToPage(clampedPage + 1)}
              disabled={clampedPage === totalPages}
              className="
                px-3 py-2 rounded-lg border border-neutral-300
                bg-white text-sm
                hover:bg-neutral-50
                disabled:opacity-50 disabled:cursor-not-allowed
              "
            >
              Suivant
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
