"use client";

import ClientCard from "@/src/components/ClientCard";
import { SellerClientStat } from "@/src/models/SellerStats";
import { paginate } from "./utilsStats";

type Props = {
  clients: SellerClientStat[];
  page: number;
  pageSize: number;
};

export default function ClientsStatsTab({
  clients,
  page,
  pageSize,
}: Props) {
  if (clients.length === 0) {
    return (
      <div className="p-6 bg-white rounded-xl border border-dashed text-neutral-600">
        Aucune commande client pour le moment.
      </div>
    );
  }

  const paginated = paginate(clients, page, pageSize);

  return (
    <div className="space-y-3">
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
              font-semibold text-md
			  text-primary
              text-center
              md:text-right sm:order-last
              shrink-0 min-w-[120px]
            "
          >
            {client.ordersCount} commandes
          </div>

          {/* CLIENT CARD — LARGE ON DESKTOP */}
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
    </div>
  );
}
