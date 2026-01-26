"use client";

import { useMemo } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import AppHeader from "@/src/components/AppHeader";
import { Protected } from "@/src/components/app/Protected";
import { clientOrdersQueryOptions } from "@/src/services/queries";
import { formatAmount, formatOrderDate } from "../../utils/formatters";
import { getOrderStatusLabel } from "@/src/utils/orderStatus";
import { OrdersList } from "../../components/OrdersList";
import type { Order } from "@/src/models/Order";

const resolveOrderReference = (order: Order) =>
  order.orderReference ?? `ORD-${order.id}`;

export default function GlobalOrderDetailPage() {
  const params = useParams<{ reference: string }>();
  const reference = useMemo(
    () => decodeURIComponent(params?.reference ?? ""),
    [params?.reference]
  );

  const ordersQuery = useQuery({
    ...clientOrdersQueryOptions,
  });

  const orders = (ordersQuery.data ?? []) as Order[];
  const matchingOrders = useMemo(
    () => orders.filter((order) => resolveOrderReference(order) === reference),
    [orders, reference]
  );

  const hasLoaded = !ordersQuery.isLoading;
  const hasError = ordersQuery.error;

  return (
    <Protected>
      <main className="min-h-screen bg-background text-foreground">
        <AppHeader />

        <div className="mx-auto max-w-5xl space-y-4 px-4 py-8">
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold">
              Commande #{reference || "—"}
            </h1>
            <p className="text-sm text-neutral-500">
              Détails globaux de la commande
            </p>
          </div>

          {ordersQuery.isLoading && <p>Chargement...</p>}
          {hasError && (
            <p className="text-red-600">
              Impossible de charger les détails de la commande.
            </p>
          )}
          {hasLoaded && !hasError && matchingOrders.length === 0 && (
            <p className="text-red-600">Commande introuvable.</p>
          )}

          {matchingOrders.length > 0 && (
            <OrdersList
              orders={matchingOrders}
              statusLabel={getOrderStatusLabel}
              formatAmount={formatAmount}
              formatOrderDate={formatOrderDate}
              isSellerView={false}
              showAccordion={false}
            />
          )}
        </div>
      </main>
    </Protected>
  );
}
