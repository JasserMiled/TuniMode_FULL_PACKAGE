import { type SyntheticEvent, useMemo, useState } from "react";
import Link from "next/link";
import { Order, OrderItem } from "@/src/models/Order";
import { Listing } from "@/src/models/Listing";
import ListingCard from "@/src/components/ListingCard";
import SellerOrderActions from "@/src/orders/components/OrderActions/SellerOrderActions";
import ClientOrderActions from "@/src/orders/components/OrderActions/ClientOrderActions";
import UserRatingLink from "@/src/components/UserRatingLink";
import { useAuth } from "@/src/context/AuthContext";
import { reviewsClient } from "@/src/services/reviewsClient";
import { useQueries, useQueryClient } from "@tanstack/react-query";
import { orderReviewsQueryOptions } from "@/src/services/queries";
import { queryKeys } from "@/src/services/queryKeys";
import { Review } from "@/src/models/Review";

type Props = {
  orders: Order[];
  statusLabel: (s: string) => string;
  formatAmount: (n?: number | null) => string;
  formatOrderDate: (d?: string | null) => string;
  showSellerActions?: boolean;
  isSellerView?: boolean;
  showAccordion?: boolean;
  refetchOrders?: () => Promise<any>;
};

type VendorGroup = {
  id: string;
  name: string;
  status: string;
  orders: Order[];
  items: OrderItem[];
  itemsSubtotal: number;
  shippingTotal: number;
  totalAmount: number;
};

type OrderGroup = {
  id: string;
  reference: string;
  createdAt?: string | null;
  totalAmount: number;
  vendors: VendorGroup[];
};

const getOrderReference = (order: Order, isSellerView: boolean) => {
  if (isSellerView) {
    return (
      order.sellerOrderReference ??
      order.orderReference ??
      `ORD-${order.id}`
    );
  }

  return order.orderReference ?? `ORD-${order.id}`;
};

const toOrderItems = (order: Order): OrderItem[] => {
  if (order.items && order.items.length > 0) {
    return order.items;
  }

  return [
    {
      variantId: order.listingId,
      listingId: order.listingId,
      listingTitle: order.listingTitle,
      listingReferenceCode: order.listingReferenceCode,
      quantity: order.quantity,
      unitPrice: order.totalAmount,
      totalPrice: order.totalAmount,
      color: order.color,
      size: order.size,
    },
  ];
};

const getItemLabel = (item: OrderItem) => {
  const sizeLabel = item.size ? item.size : null;
  const colorLabel = item.color?.name ? item.color.name : null;
  const variantLabel = [sizeLabel, colorLabel].filter(Boolean).join(" / ");

  return variantLabel
    ? `${item.listingTitle} (${variantLabel})`
    : item.listingTitle;
};

const sumItemsSubtotal = (items: OrderItem[]) =>
  items.reduce(
    (total, item) =>
      total +
      (item.totalPrice ?? Number(item.unitPrice ?? 0) * Number(item.quantity ?? 0)),
    0
  );

const getItemTotal = (item: OrderItem) =>
  item.totalPrice ?? Number(item.unitPrice ?? 0) * Number(item.quantity ?? 0);

const formatCurrency = (formatAmount: Props["formatAmount"], value: number) =>
  `${formatAmount(value)} €`;

const eligibleForReviewStatuses = new Set([
  "PENDING",
  "confirmed",
  "shipped",
  "delivered",
  "delivred",
  "ready_for_pickup",
  "picked_up",
  "received",
  "completed",
]);

const buildListingStub = (item: OrderItem): Listing => ({
  id: item.listingId,
  sellerId: 0,
  userId: 0,
  title: item.listingTitle,
  description: null,
  price: Number(item.unitPrice ?? item.totalPrice ?? 0),
  imageUrl: null,
  imageUrls: [],
  sizes: [],
  colors: [],
  gender: null,
  condition: null,
  categoryId: null,
  city: null,
  deliveryAvailable: false,
  pickupOnSite: false,
  acceptOffers: false,
  shippingPrice: null,
  freeShippingThreshold: null,
  categoryName: null,
  sellerName: null,
  status: null,
  isDeleted: false,
  referenceCode: item.listingReferenceCode ?? null,
  sellerRating: null,
  sellerReviewsCount: null,
  createdAt: null,
  variants: [],
});

const buildOrderGroups = (orders: Order[], isSellerView: boolean): OrderGroup[] => {
  const groups = new Map<string, OrderGroup>();

  orders.forEach((order) => {
    const reference = getOrderReference(order, isSellerView);
    const groupId = reference;
    const existing = groups.get(groupId);

    if (!existing) {
      groups.set(groupId, {
        id: groupId,
        reference,
        createdAt: order.createdAt,
        totalAmount: order.totalAmount ?? 0,
        vendors: [],
      });
    } else {
      existing.totalAmount += order.totalAmount ?? 0;
      if (!existing.createdAt) {
        existing.createdAt = order.createdAt;
      }
    }
  });

  orders.forEach((order) => {
    const reference = getOrderReference(order, isSellerView);
    const group = groups.get(reference);
    if (!group) return;

    const vendorId = order.sellerId ? String(order.sellerId) : order.sellerName ?? reference;
    const vendorName = order.sellerName ?? "Vendeur";
    const vendorGroup = group.vendors.find((vendor) => vendor.id === vendorId);
    const orderItems = toOrderItems(order);
    const itemsSubtotal = sumItemsSubtotal(orderItems);
    const shippingTotal = Number(order.shippingPrice ?? 0);
    const totalAmount = Number(order.totalAmount ?? 0);

    if (vendorGroup) {
      vendorGroup.orders.push(order);
      vendorGroup.items.push(...orderItems);
      vendorGroup.itemsSubtotal += itemsSubtotal;
      vendorGroup.shippingTotal += shippingTotal;
      vendorGroup.totalAmount += totalAmount;
      return;
    }

    group.vendors.push({
      id: vendorId,
      name: vendorName,
      status: order.status,
      orders: [order],
      items: [...orderItems],
      itemsSubtotal,
      shippingTotal,
      totalAmount,
    });
  });

  return Array.from(groups.values());
};

type ParticipantInfo = {
  label: string;
  userId?: number | null;
  fallbackName: string;
  missingLabel: string;
};

const getParticipantInfo = (
  vendor: VendorGroup,
  isSellerView: boolean
): ParticipantInfo => {
  const referenceOrder = vendor.orders[0];
  if (isSellerView) {
    return {
      label: "Client :",
      userId: referenceOrder?.clientId,
      fallbackName: referenceOrder?.clientName ?? "Client",
      missingLabel: "Client introuvable",
    };
  }

  return {
    label: "Vendeur :",
    userId: referenceOrder?.sellerId,
    fallbackName: referenceOrder?.sellerName ?? vendor.name ?? "Vendeur",
    missingLabel: "Vendeur introuvable",
  };
};

const getReviewActionLabel = (isSellerView: boolean) =>
  isSellerView ? "Évaluer le client" : "Évaluer le vendeur";

export function OrdersList({
  orders,
  statusLabel,
  formatAmount,
  formatOrderDate,
  showSellerActions = false,
  isSellerView = false,
  showAccordion = true,
  refetchOrders,
}: Props) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const groupedOrders = buildOrderGroups(orders, isSellerView);
  const stopPropagation = (event: SyntheticEvent) => event.stopPropagation();
  const [reviewModalOrder, setReviewModalOrder] = useState<Order | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [localReviewedOrders, setLocalReviewedOrders] = useState<number[]>([]);

  const extractError = (error: unknown) =>
    error instanceof Error ? error.message : "Une erreur est survenue";

  const orderIds = useMemo(
    () => Array.from(new Set(orders.map((order) => order.id))),
    [orders]
  );

  const reviewQueries = useQueries({
    queries: orderIds.map((orderId) => ({
      ...orderReviewsQueryOptions(orderId),
      enabled: Boolean(user && orderId),
    })),
  });

  const reviewedByOrderId = useMemo(() => {
    const lookup = new Map<number, boolean>();
    orderIds.forEach((orderId, index) => {
      const query = reviewQueries[index];
      const reviews = (query?.data ?? []) as Review[];
      const hasReviewed = Boolean(
        user && reviews.some((review) => review.reviewerId === user.id)
      );
      lookup.set(orderId, hasReviewed);
    });
    return lookup;
  }, [orderIds, reviewQueries, user]);

  const isOrderReviewed = (orderId: number) =>
    localReviewedOrders.includes(orderId) || Boolean(reviewedByOrderId.get(orderId));

  const canReviewOrder = (order: Order) =>
    Boolean(
      user &&
        (Number(user.id) === Number(order.clientId) ||
          Number(user.id) === Number(order.sellerId))
    );

  const closeReviewModal = () => {
    setReviewModalOrder(null);
    setReviewComment("");
    setReviewRating(5);
    setReviewError(null);
  };

  const submitReview = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!reviewModalOrder || !user) return;

    const normalizedRating = Math.min(5, Math.max(1, Math.round(reviewRating)));

    setIsSubmittingReview(true);
    setReviewError(null);

    try {
      await reviewsClient.submitReview({
        sellerOrderId: reviewModalOrder.id,
        rating: normalizedRating,
        comment: reviewComment.trim() || undefined,
      });
      setLocalReviewedOrders((prev) =>
        prev.includes(reviewModalOrder.id) ? prev : [...prev, reviewModalOrder.id]
      );
      await queryClient.invalidateQueries({
        queryKey: queryKeys.orderReviews(reviewModalOrder.id),
      });
      closeReviewModal();
    } catch (error) {
      setReviewError(extractError(error));
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div className="space-y-4">
      {groupedOrders.map((orderGroup) =>
        showAccordion ? (
          <details
            key={orderGroup.id}
            className="rounded-lg border border-neutral-200 bg-white shadow-sm"
          >
            <summary className="cursor-pointer select-none px-4 py-3 text-sm font-semibold text-neutral-800">
              <span className="flex flex-wrap items-center gap-2">
                <span>
                  Commande #
                  {!isSellerView ? (
                    <Link
                      href={`/orders/reference/${encodeURIComponent(
                        orderGroup.reference
                      )}`}
                      onClick={stopPropagation}
                      className="font-semibold text-blue-700 hover:underline"
                    >
                      {orderGroup.reference}
                    </Link>
                  ) : (
                    <span>{orderGroup.reference}</span>
                  )}{" "}
                  — Date : {formatOrderDate(orderGroup.createdAt)} TOTAL :{" "}
                  {formatCurrency(formatAmount, orderGroup.totalAmount)}
                </span>
              </span>
            </summary>
            <div className="border-t border-neutral-100 px-4 py-3 space-y-3">
              {orderGroup.vendors.map((vendor) => (
                <details
                  key={vendor.id}
                  className="rounded-md border border-neutral-200 bg-neutral-50"
                >
                  <summary className="cursor-pointer select-none px-4 py-3 text-sm font-medium text-neutral-800">
                    <div className="flex flex-wrap items-center gap-2">
                      {(() => {
                        const participant = getParticipantInfo(vendor, isSellerView);
                        return participant.userId ? (
                          <>
                            <span className="text-gray-600">
                              {participant.label}
                            </span>
                            <span onClick={stopPropagation}>
                              <UserRatingLink
                                userId={participant.userId}
                                fallbackName={participant.fallbackName}
                                className="inline-flex items-center gap-2"
                              />
                            </span>
                          </>
                        ) : (
                          <span className="text-gray-400 italic">
                            {participant.missingLabel}
                          </span>
                        );
                      })()}
                      {!isSellerView && vendor.orders[0]?.sellerOrderReference && (
                        <span className="text-gray-600">
                          — Réf. vendeur :{" "}
                          <Link
                            href={`/orders/${vendor.orders[0].id}`}
                            onClick={stopPropagation}
                            className="font-semibold text-blue-700 hover:underline"
                          >
                            {vendor.orders[0].sellerOrderReference}
                          </Link>
                        </span>
                      )}
                      <span>
                        — Statut : {statusLabel(vendor.status)} Total vendeur :{" "}
                        {formatCurrency(formatAmount, vendor.totalAmount)}
                      </span>
                      {vendor.orders[0] &&
                        eligibleForReviewStatuses.has(vendor.orders[0].status) &&
                        canReviewOrder(vendor.orders[0]) && (
                          <span onClick={stopPropagation}>
                            {isOrderReviewed(vendor.orders[0].id) ? (
                              <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                                Commande Evalué
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setReviewModalOrder(vendor.orders[0])}
                                className="inline-flex items-center rounded-full border border-blue-200 px-3 py-1 text-xs font-semibold text-blue-700 hover:border-blue-300 hover:text-blue-800"
                              >
                                {getReviewActionLabel(isSellerView)}
                              </button>
                            )}
                          </span>
                        )}
                    </div>
                  </summary>
                  <div className="border-t border-neutral-200 px-4 py-3 text-sm text-neutral-700">
                    <ul className="space-y-2">
                      {vendor.items.map((item, index) => (
                        <li
                          key={`${item.listingId}-${index}`}
                          className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className="w-[100px] shrink-0"
                              onClick={stopPropagation}
                            >
                              <ListingCard
                                listing={buildListingStub(item)}
                                miniature
                              />
                            </div>
                            <span>{getItemLabel(item)}</span>
                          </div>
                          <span>
                            x{item.quantity}{" "}
                            {formatCurrency(formatAmount, getItemTotal(item))}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-4 space-y-1 border-t border-neutral-200 pt-3 text-sm">
                      <div className="flex justify-between font-medium">
                        <span>Sous-total articles :</span>
                        <span>
                          {formatCurrency(formatAmount, vendor.itemsSubtotal)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Livraison :</span>
                        <span>
                          {formatCurrency(formatAmount, vendor.shippingTotal)}
                        </span>
                      </div>
                    </div>
                    {showSellerActions && refetchOrders && (
                      <div className="mt-4 border-t border-neutral-200 pt-3 space-y-3">
                        {vendor.orders.map((order) => (
                          <div
                            key={order.id}
                            className="rounded-md border border-neutral-200 bg-white px-3 py-2"
                            onClick={stopPropagation}
                          >
                            <div className="text-xs text-neutral-500">
                              Actions pour {order.listingTitle}
                            </div>
                            {order.receptionMode === "livraison" && (
                              <details className="mt-2 rounded-md border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs text-neutral-600">
                                <summary className="cursor-pointer font-medium text-neutral-700">
                                  Livraison
                                </summary>
                                <div className="mt-2 space-y-1">
                                  <div>
                                    <span className="font-medium">Adresse :</span>{" "}
                                    {order.shippingAddress || "—"}
                                  </div>
                                  <div>
                                    <span className="font-medium">Téléphone :</span>{" "}
                                    {order.phone || "—"}
                                  </div>
                                </div>
                              </details>
                            )}
                            <SellerOrderActions
                              order={order}
                              onStopPropagation={stopPropagation}
                              refetchOrders={refetchOrders}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                    {!isSellerView && refetchOrders && (
                      <div className="mt-4 border-t border-neutral-200 pt-3 space-y-3">
                        {vendor.orders.map((order) => (
                          <div
                            key={order.id}
                            className="rounded-md border border-neutral-200 bg-white px-3 py-2"
                            onClick={stopPropagation}
                          >
                            <div className="text-xs text-neutral-500">
                              Actions pour {order.listingTitle}
                            </div>
                            {order.receptionMode === "livraison" && (
                              <details className="mt-2 rounded-md border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs text-neutral-600">
                                <summary className="cursor-pointer font-medium text-neutral-700">
                                  Livraison
                                </summary>
                                <div className="mt-2 space-y-1">
                                  <div>
                                    <span className="font-medium">Adresse :</span>{" "}
                                    {order.shippingAddress || "—"}
                                  </div>
                                  <div>
                                    <span className="font-medium">Téléphone :</span>{" "}
                                    {order.phone || "—"}
                                  </div>
                                </div>
                              </details>
                            )}
                            <ClientOrderActions
                              order={order}
                              onStopPropagation={stopPropagation}
                              refetchOrders={refetchOrders}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </details>
              ))}
            </div>
          </details>
        ) : (
          <div
            key={orderGroup.id}
            className="rounded-lg border border-neutral-200 bg-white shadow-sm"
          >
            <div className="px-4 py-3 text-sm font-semibold text-neutral-800">
              <span className="flex flex-wrap items-center gap-2">
                <span>
                  Commande #
                  {!isSellerView ? (
                    <Link
                      href={`/orders/reference/${encodeURIComponent(
                        orderGroup.reference
                      )}`}
                      onClick={stopPropagation}
                      className="font-semibold text-blue-700 hover:underline"
                    >
                      {orderGroup.reference}
                    </Link>
                  ) : (
                    <span>{orderGroup.reference}</span>
                  )}{" "}
                  — Date : {formatOrderDate(orderGroup.createdAt)} TOTAL :{" "}
                  {formatCurrency(formatAmount, orderGroup.totalAmount)}
                </span>
              </span>
            </div>
            <div className="border-t border-neutral-100 px-4 py-3 space-y-3">
              {orderGroup.vendors.map((vendor) => (
                <div
                  key={vendor.id}
                  className="rounded-md border border-neutral-200 bg-neutral-50"
                >
                  <div className="px-4 py-3 text-sm font-medium text-neutral-800">
                    <div className="flex flex-wrap items-center gap-2">
                      {(() => {
                        const participant = getParticipantInfo(vendor, isSellerView);
                        return participant.userId ? (
                          <>
                            <span className="text-gray-600">{participant.label}</span>
                            <span onClick={stopPropagation}>
                              <UserRatingLink
                                userId={participant.userId}
                                fallbackName={participant.fallbackName}
                                className="inline-flex items-center gap-2"
                              />
                            </span>
                          </>
                        ) : (
                          <span className="text-gray-400 italic">
                            {participant.missingLabel}
                          </span>
                        );
                      })()}
                      {!isSellerView && vendor.orders[0]?.sellerOrderReference && (
                        <span className="text-gray-600">
                          — Réf. vendeur :{" "}
                          <Link
                            href={`/orders/${vendor.orders[0].id}`}
                            onClick={stopPropagation}
                            className="font-semibold text-blue-700 hover:underline"
                          >
                            {vendor.orders[0].sellerOrderReference}
                          </Link>
                        </span>
                      )}
                      <span>
                        — Statut : {statusLabel(vendor.status)} Total vendeur :{" "}
                        {formatCurrency(formatAmount, vendor.totalAmount)}
                      </span>
                      {vendor.orders[0] &&
                        eligibleForReviewStatuses.has(vendor.orders[0].status) &&
                        canReviewOrder(vendor.orders[0]) && (
                          <span onClick={stopPropagation}>
                            {isOrderReviewed(vendor.orders[0].id) ? (
                              <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                                Commande Evalué
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setReviewModalOrder(vendor.orders[0])}
                                className="inline-flex items-center rounded-full border border-blue-200 px-3 py-1 text-xs font-semibold text-blue-700 hover:border-blue-300 hover:text-blue-800"
                              >
                                {getReviewActionLabel(isSellerView)}
                              </button>
                            )}
                          </span>
                        )}
                    </div>
                  </div>
                  <div className="border-t border-neutral-200 px-4 py-3 text-sm text-neutral-700">
                    <ul className="space-y-2">
                      {vendor.items.map((item, index) => (
                        <li
                          key={`${item.listingId}-${index}`}
                          className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className="w-[100px] shrink-0"
                              onClick={stopPropagation}
                            >
                              <ListingCard
                                listing={buildListingStub(item)}
                                miniature
                              />
                            </div>
                            <span>{getItemLabel(item)}</span>
                          </div>
                          <span>
                            x{item.quantity}{" "}
                            {formatCurrency(formatAmount, getItemTotal(item))}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-4 space-y-1 border-t border-neutral-200 pt-3 text-sm">
                      <div className="flex justify-between font-medium">
                        <span>Sous-total articles :</span>
                        <span>
                          {formatCurrency(formatAmount, vendor.itemsSubtotal)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Livraison :</span>
                        <span>
                          {formatCurrency(formatAmount, vendor.shippingTotal)}
                        </span>
                      </div>
                    </div>
                    {showSellerActions && refetchOrders && (
                      <div className="mt-4 border-t border-neutral-200 pt-3 space-y-3">
                        {vendor.orders.map((order) => (
                          <div
                            key={order.id}
                            className="rounded-md border border-neutral-200 bg-white px-3 py-2"
                            onClick={stopPropagation}
                          >
                            <div className="text-xs text-neutral-500">
                              Actions pour {order.listingTitle}
                            </div>
                            {order.receptionMode === "livraison" && (
                              <details className="mt-2 rounded-md border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs text-neutral-600">
                                <summary className="cursor-pointer font-medium text-neutral-700">
                                  Livraison
                                </summary>
                                <div className="mt-2 space-y-1">
                                  <div>
                                    <span className="font-medium">Adresse :</span>{" "}
                                    {order.shippingAddress || "—"}
                                  </div>
                                  <div>
                                    <span className="font-medium">Téléphone :</span>{" "}
                                    {order.phone || "—"}
                                  </div>
                                </div>
                              </details>
                            )}
                            <SellerOrderActions
                              order={order}
                              onStopPropagation={stopPropagation}
                              refetchOrders={refetchOrders}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                    {!isSellerView && refetchOrders && (
                      <div className="mt-4 border-t border-neutral-200 pt-3 space-y-3">
                        {vendor.orders.map((order) => (
                          <div
                            key={order.id}
                            className="rounded-md border border-neutral-200 bg-white px-3 py-2"
                            onClick={stopPropagation}
                          >
                            <div className="text-xs text-neutral-500">
                              Actions pour {order.listingTitle}
                            </div>
                            {order.receptionMode === "livraison" && (
                              <details className="mt-2 rounded-md border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs text-neutral-600">
                                <summary className="cursor-pointer font-medium text-neutral-700">
                                  Livraison
                                </summary>
                                <div className="mt-2 space-y-1">
                                  <div>
                                    <span className="font-medium">Adresse :</span>{" "}
                                    {order.shippingAddress || "—"}
                                  </div>
                                  <div>
                                    <span className="font-medium">Téléphone :</span>{" "}
                                    {order.phone || "—"}
                                  </div>
                                </div>
                              </details>
                            )}
                            <ClientOrderActions
                              order={order}
                              onStopPropagation={stopPropagation}
                              refetchOrders={refetchOrders}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      )}
      {reviewModalOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
          role="dialog"
          aria-modal="true"
          onClick={closeReviewModal}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-neutral-900">
                  {getReviewActionLabel(isSellerView)}
                </h2>
                <p className="text-sm text-neutral-500">
                  Commande #{reviewModalOrder.orderReference ?? reviewModalOrder.id}
                </p>
              </div>
              <button
                type="button"
                onClick={closeReviewModal}
                className="text-neutral-400 hover:text-neutral-600"
                aria-label="Fermer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={submitReview} className="mt-4 space-y-3">
              <select
                value={reviewRating}
                onChange={(event) => setReviewRating(Number(event.target.value))}
                className="w-full rounded-lg border px-3 py-2"
              >
                {[1, 2, 3, 4, 5].map((rating) => (
                  <option key={rating} value={rating}>
                    {rating}
                  </option>
                ))}
              </select>

              <textarea
                value={reviewComment}
                onChange={(event) => setReviewComment(event.target.value)}
                rows={4}
                className="w-full rounded-lg border px-3 py-2"
                placeholder="Votre avis"
                required
              />

              {reviewError && (
                <p className="text-sm text-red-600">{reviewError}</p>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={closeReviewModal}
                  className="rounded-lg border px-4 py-2"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-60"
                >
                  {isSubmittingReview ? "Envoi..." : "Envoyer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
