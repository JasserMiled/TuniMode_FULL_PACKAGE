"use client";

import { useMemo } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import AppHeader from "@/src/components/AppHeader";
import { Protected } from "@/src/components/app/Protected";
import { useAuth } from "@/src/context/AuthContext";
import { clientOrdersQueryOptions, sellerOrdersQueryOptions } from "@/src/services/queries";
import { formatAmount, formatOrderDate } from "../../utils/formatters";
import { getOrderStatusLabel } from "@/src/utils/orderStatus";
import { OrdersList } from "../../components/OrdersList";
import type { Order } from "@/src/models/Order";

const resolveOrderReference = (order: Order, reference: string) => {
  const primaryReference = order.orderReference ?? `ORD-${order.id}`;
  return (
    primaryReference === reference || order.sellerOrderReference === reference
  );
};

export default function GlobalOrderDetailPage() {
  const { user, isAuthLoading } = useAuth();
  const params = useParams<{ reference: string }>();
  const reference = useMemo(
    () => decodeURIComponent(params?.reference ?? ""),
    [params?.reference]
  );

  const orderQueryOptions = useMemo(() => {
    if (user?.role === "seller") {
      return sellerOrdersQueryOptions;
    }
    if (user?.role === "client") {
      return clientOrdersQueryOptions;
    }
    return null;
  }, [user?.role]);

  const isRoleSupported = Boolean(orderQueryOptions);

  const ordersQuery = useQuery({
    queryKey: orderQueryOptions?.queryKey ?? ["orders", "reference", reference],
    queryFn: orderQueryOptions?.queryFn ?? (() => Promise.resolve([])),
    enabled: isRoleSupported && !isAuthLoading,
  });

  const orders = (ordersQuery.data ?? []) as Order[];
  const matchingOrders = useMemo(
    () => orders.filter((order) => resolveOrderReference(order, reference)),
    [orders, reference]
  );
  const isSeller = user?.role === "seller";
  const isClient = user?.role === "client";
  const isSellerView = isSeller || !isClient;

  const hasLoaded = ordersQuery.isFetched;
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

          {!isRoleSupported && !isAuthLoading && (
            <p className="text-red-600">
              Cette section est réservée aux comptes client ou vendeur.
            </p>
          )}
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
              showSellerActions={isSellerView}
              isSellerView={isSellerView}
              showAccordion={false}
              refetchOrders={ordersQuery.refetch}
            />
          )}
        </div>
      </main>
    </Protected>
  );
}
