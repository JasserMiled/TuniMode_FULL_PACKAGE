"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Listing } from "@/src/models/Listing";
import { OrderItem } from "@/src/models/Order";
import { Review } from "@/src/models/Review";
import { Protected } from "@/src/components/app/Protected";
import { useAuth } from "@/src/context/AuthContext";
import ListingCard from "@/src/components/ListingCard";
import AppHeader from "@/src/components/AppHeader";
import UserRatingLink from "@/src/components/UserRatingLink";
import RatingStars from "@/src/components/RatingStars";
import ColorBadge from "@/src/components/colors/ColorBadge";
import { formatAmount, formatOrderDate } from "@/src/utils/formatters";
import { getOrderStatusColor, getOrderStatusLabel } from "@/src/utils/orderStatus";
import { sanitizeText } from "@/src/utils/sanitize";
import { reviewsClient } from "@/src/services/reviewsClient";
import {
  listingDetailQueryOptions,
  orderDetailQueryOptions,
  orderReviewsQueryOptions,
} from "@/src/services/queries";
import { queryKeys } from "@/src/services/queryKeys";
import useOrderActions from "@/src/hooks/useOrderActions";

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const { user } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [reviewsErrorMessage, setReviewsErrorMessage] = useState<string | null>(null);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const orderId = Number(params?.id);
  const isOrderIdValid = Number.isFinite(orderId) && orderId > 0;

  const extractError = (e: unknown) =>
    e instanceof Error ? e.message : "Une erreur est survenue";

  const resolveListingErrorMessage = (message: string) => {
    const lower = message.toLowerCase();
    if (lower.includes("supprimée définitivement") || lower.includes("introuvable")) {
      return "Annonce supprimée";
    }
    if (lower.includes("supprimée")) {
      return "Annonce supprimée";
    }
    return "Impossible de charger l’annonce";
  };

  const orderQuery = useQuery({
    ...orderDetailQueryOptions(isOrderIdValid ? orderId : null),
    enabled: isOrderIdValid,
  });

  const orderError = orderQuery.error as Error | undefined;
  const loadingOrders = orderQuery.isLoading;
  const fetchError = orderError ? extractError(orderError) : null;
  const combinedError = error ?? fetchError;
  const order = orderQuery.data ?? null;
  const orderNotFound = !order && !loadingOrders && !combinedError;

  const listingQuery = useQuery({
    ...listingDetailQueryOptions(order?.listingId ?? null),
    queryKey: queryKeys.listing(order?.listingId ?? null),
    enabled: Boolean(order?.listingId),
  });

  const listing = (listingQuery.data ?? null) as Listing | null;
  const isListingLoading = listingQuery.isFetching;
  const listingError = listingQuery.error
    ? resolveListingErrorMessage(extractError(listingQuery.error))
    : null;

  const toOrderItems = (orderValue: typeof order): OrderItem[] => {
    if (!orderValue) return [];
    if (orderValue.items && orderValue.items.length > 0) {
      return orderValue.items;
    }

    return [
      {
        variantId: orderValue.listingId,
        listingId: orderValue.listingId,
        listingTitle: orderValue.listingTitle,
        listingReferenceCode: orderValue.listingReferenceCode,
        quantity: orderValue.quantity,
        unitPrice: orderValue.totalAmount,
        totalPrice: orderValue.totalAmount,
        color: orderValue.color,
        size: orderValue.size,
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

  const reviewsQuery = useQuery({
    ...orderReviewsQueryOptions(order?.id ?? null),
    enabled: Boolean(order?.id),
  });
  const reviews = (reviewsQuery.data ?? []) as Review[];
  const reviewsError =
    reviewsErrorMessage ??
    (reviewsQuery.error ? extractError(reviewsQuery.error) : null);

  const {
    updateSellerStatus,
    cancelOrder,
    confirmOrderReception,
    returnOrder,
  } = useOrderActions({
    onSuccess: () =>
      Promise.all([orderQuery.refetch(), reviewsQuery.refetch()]).then(
        () => undefined
      ),
    onError: (error) => setError(extractError(error)),
  });

  const renderActions = () => {
    if (!order || !user?.role) return null;

    const Wrapper = ({ children }: { children: React.ReactNode }) => (
      <div className="flex flex-col gap-2 items-stretch">{children}</div>
    );

    if (user.role === "seller") {
      switch (order.status) {
        case "pending":
          return (
            <Wrapper>
              <button
                onClick={() => updateSellerStatus(order.id, "confirmed")}
                className="w-full rounded-lg bg-blue-600 px-3 py-1.5 text-white"
              >
                Confirmer
              </button>
              <button
                onClick={() => updateSellerStatus(order.id, "refused")}
                className="w-full rounded-lg border border-red-500 px-3 py-1.5 text-red-600"
              >
                Refuser
              </button>
            </Wrapper>
          );

        case "confirmed":
          return (
            <Wrapper>
              {order.receptionMode === "livraison" && (
                <button
                  onClick={() => updateSellerStatus(order.id, "shipped")}
                  className="w-full rounded-lg bg-purple-600 px-3 py-1.5 text-white"
                >
                  Marquer expédiée
                </button>
              )}
              {order.receptionMode === "retrait" && (
                <button
                  onClick={() => updateSellerStatus(order.id, "ready_for_pickup")}
                  className="w-full rounded-lg border border-orange-500 px-3 py-1.5 text-orange-600"
                >
                  Mettre à retirer
                </button>
              )}
              <button
                onClick={() => updateSellerStatus(order.id, "cancelled")}
                className="w-full rounded-lg border border-red-500 px-3 py-1.5 text-red-600"
              >
                Annuler
              </button>
            </Wrapper>
          );

        case "shipped":
          return (
            <Wrapper>
              <button
                onClick={() => updateSellerStatus(order.id, "delivered")}
                className="w-full rounded-lg bg-indigo-600 px-3 py-1.5 text-white"
              >
                Marquer livrée
              </button>
            </Wrapper>
          );

        case "ready_for_pickup":
          return (
            <Wrapper>
              <button
                onClick={() => updateSellerStatus(order.id, "picked_up")}
                className="w-full rounded-lg bg-teal-600 px-3 py-1.5 text-white"
              >
                Marquer retirée
              </button>
              <button
                onClick={() => updateSellerStatus(order.id, "cancelled")}
                className="w-full rounded-lg border border-red-500 px-3 py-1.5 text-red-600"
              >
                Annuler
              </button>
            </Wrapper>
          );

        case "picked_up":
        case "received":
        case "delivered":
          return (
            <Wrapper>
              <button
                onClick={() => updateSellerStatus(order.id, "completed")}
                className="w-full rounded-lg bg-emerald-600 px-3 py-1.5 text-white"
              >
                Terminer
              </button>
            </Wrapper>
          );

        default:
          return null;
      }
    }

    if (user.role === "client") {
      switch (order.status) {
        case "pending":
          return (
            <Wrapper>
              <button
                onClick={() => cancelOrder(order.id)}
                className="w-full rounded-lg border border-red-500 px-3 py-1.5 text-red-600"
              >
                Annuler la commande
              </button>
            </Wrapper>
          );

        case "shipped":
        case "delivered":
          return (
            <Wrapper>
              <button
                onClick={() => confirmOrderReception(order.id)}
                className="w-full rounded-lg bg-green-600 px-3 py-1.5 text-white"
              >
                Confirmer la réception
              </button>
              <button
                onClick={() => returnOrder(order.id)}
                className="w-full rounded-lg border border-red-500 px-3 py-1.5 text-red-600"
              >
                Refuser la réception
              </button>
            </Wrapper>
          );

        default:
          return null;
      }
    }

    return null;
  };

  const eligibleForReviewStatuses = new Set([
    "confirmed",
    "shipped",
    "delivered",
    "delivred",
    "ready_for_pickup",
    "picked_up",
    "received",
    "completed",
  ]);

  const canEvaluate = Boolean(
    order && user && eligibleForReviewStatuses.has(order.status)
  );

  const hasLeftReview = Boolean(
    user && reviews.some((review) => review.reviewerId === user.id)
  );

  const sellerUserId = listing?.userId ?? order?.sellerId ?? null;
  const sellerName = listing?.sellerName ?? order?.sellerName ?? undefined;
  const orderItems = toOrderItems(order);
  const hasMultipleItems = orderItems.length > 1;
  const primaryItem = orderItems[0];
  const itemsTotalQuantity = orderItems.reduce(
    (total, item) => total + Number(item.quantity ?? 0),
    0
  );
  const displayOrderReference =
    order?.sellerOrderReference ?? order?.orderReference;
  const safeOrderReference = sanitizeText(displayOrderReference);
  const safeListingReference = sanitizeText(
    primaryItem?.listingReferenceCode ?? listing?.referenceCode ?? order?.listingReferenceCode
  );
  const safeSellerName = sanitizeText(sellerName);
  const safeOrderColor = !hasMultipleItems
    ? order?.color ?? primaryItem?.color ?? null
    : null;
  const safeOrderSize = !hasMultipleItems
    ? sanitizeText(order?.size ?? primaryItem?.size)
    : null;
  const isOfferOrder = order?.orderType === "OFFER_ORDER";
  const referenceTotal = order?.defaultTotalAmount ?? order?.totalAmount ?? 0;
  const proposedTotal = order?.proposedTotalAmount ?? order?.totalAmount ?? 0;
  const formattedOrderDate = order?.createdAt
    ? formatOrderDate(order.createdAt)
    : null;
  const sellerReviewsCount = listing?.sellerReviewsCount ?? 0;

  const getInitials = (name?: string | null) => {
    if (!name) return "?";

    const parts = name
      .split(" ")
      .map((part) => part.trim())
      .filter(Boolean);

    const initials = parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
    return initials.slice(0, 2) || "?";
  };

  const submitReview = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!order || !user) return;

    const normalizedRating = Math.min(5, Math.max(1, Math.round(reviewRating)));

    setIsSubmittingReview(true);

    try {
      await reviewsClient.submitReview({
        sellerOrderId: order.id,
        rating: normalizedRating,
        comment: reviewComment.trim() || undefined,
      });

      await reviewsQuery.refetch();
      setShowReviewForm(false);
      setReviewComment("");
      setReviewRating(5);
      setReviewsErrorMessage(null);
    } catch (e) {
      setReviewsErrorMessage(extractError(e));
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const sellerRating = listing?.sellerRating ?? 0;

  return (
    <Protected>
      <main className="min-h-screen bg-background text-foreground">
        <AppHeader />

        <div className="mx-auto max-w-5xl space-y-4 px-4 py-8">
          {combinedError && <p className="text-red-600">{combinedError}</p>}
          {loadingOrders && <p>Chargement...</p>}
          {orderNotFound && <p className="text-red-600">Commande introuvable</p>}

          {order && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="md:col-span-1">
                <div className="space-y-3 rounded-2xl bg-gray-50 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-gray-700">Articles</p>
                    <p className="text-xs text-gray-500">
                      {itemsTotalQuantity} article
                      {itemsTotalQuantity > 1 ? "s" : ""}
                    </p>
                  </div>
                  {orderItems.length > 0 ? (
                    <ul className="space-y-3">
                      {orderItems.map((item) => {
                        const resolvedListing =
                          listing && listing.id === item.listingId ? listing : buildListingStub(item);
                        return (
                          <li key={`${item.listingId}-${item.variantId}`}>
                            <div className="flex items-start gap-3">
                              <div className="shrink-0">
                                <ListingCard listing={resolvedListing} miniature />
                              </div>
                              <div className="space-y-1 text-sm text-gray-700">
                                <p className="font-medium text-gray-800">
                                  {getItemLabel(item)}
                                </p>
                                <p className="text-xs text-gray-500">
                                  Quantité : {item.quantity}
                                </p>
                                {item.listingReferenceCode && (
                                  <p className="text-xs text-gray-500">
                                    Réf. annonce :{" "}
                                    <span className="font-medium text-gray-700">
                                      {item.listingReferenceCode}
                                    </span>
                                  </p>
                                )}
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-600">
                      {listingError ??
                        (isListingLoading
                          ? "Chargement de l’annonce…"
                          : "Annonce supprimée")}
                    </p>
                  )}
                </div>
              </div>

              <div className="md:col-span-2">
                <div className="space-y-6 rounded-2xl bg-gray-50 p-6">
                  <div className="flex flex-col items-start gap-6 md:flex-row md:justify-between">
                    <div className="space-y-3">
                      <div>
                        <span className="mr-2 text-sm text-gray-600">Statut :</span>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getOrderStatusColor(
                            order.status
                          )}`}
                        >
                          {getOrderStatusLabel(order.status)}
                        </span>
                        {isOfferOrder && (
                          <span className="ml-3 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                            Offre
                          </span>
                        )}
                      </div>

                      <div className="space-y-1 text-sm text-gray-600">
                        {user?.role === "client" && sellerUserId && (
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-gray-600">Vendeur :</span>

                            <UserRatingLink
                              userId={sellerUserId}
                              fallbackName={safeSellerName}
                              className="font-medium text-[#036BC3]"
                            />

                            {sellerReviewsCount > 0 && (
                              <>
                                <RatingStars rating={sellerRating} size="sm" />
                                <span className="text-xs text-gray-500">
                                  ({sellerReviewsCount} avis)
                                </span>
                              </>
                            )}
                          </div>
                        )}
                        <p>
                          Référence commande :{" "}
                          <span className="font-medium text-gray-800">
                            {safeOrderReference || "—"}
                          </span>
                        </p>
                        <p>
                          Référence annonce :{" "}
                          <span className="font-medium text-gray-800">
                            {hasMultipleItems ? "Voir articles" : safeListingReference || "—"}
                          </span>
                        </p>
                        <p>
                          Date de commande :{" "}
                          <span className="font-medium text-gray-800">
                            {formattedOrderDate || "—"}
                          </span>
                        </p>
                        <p>
                          Type :{" "}
                          <span className="font-medium text-gray-800">
                            {isOfferOrder ? "Offre" : "Classique"}
                          </span>
                        </p>
                        <p>
                          Total par défaut :{" "}
                          <span className="font-medium text-gray-800">
                            {formatAmount(referenceTotal)} DT
                          </span>
                        </p>
                        {isOfferOrder && (
                          <p>
                            Prix proposé :{" "}
                            <span className="font-medium text-gray-800">
                              {formatAmount(proposedTotal)} DT
                            </span>
                          </p>
                        )}
                        <p>
                          Total final :{" "}
                          <span className="font-medium text-gray-800">
                            {formatAmount(order.totalAmount)} DT
                          </span>
                        </p>
                        <p>
                          Quantité :{" "}
                          <span className="font-medium text-gray-800">
                            {itemsTotalQuantity}
                          </span>
                        </p>
                        <p>
                          Mode :{" "}
                          <span className="font-medium text-gray-800">
                            {order.receptionMode === "livraison"
                              ? "Livraison"
                              : "Retrait"}
                          </span>
                        </p>
                        <div className="flex items-center gap-2">
                          <span className="text-gray-600">Couleur :</span>
                          {hasMultipleItems ? (
                            <span className="font-medium text-gray-800">
                              Voir articles
                            </span>
                          ) : safeOrderColor ? (
                            <ColorBadge color={safeOrderColor} />
                          ) : (
                            <span className="font-medium text-gray-800">—</span>
                          )}
                        </div>
                        <p>
                          Taille :{" "}
                          <span className="font-medium text-gray-800">
                            {hasMultipleItems ? "Voir articles" : safeOrderSize || "—"}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex w-full flex-col gap-2 md:min-w-[180px] md:w-auto">
                      {renderActions()}
                    </div>
                  </div>

                  <div className="space-y-3 border-t pt-4">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold">Évaluations</p>

                      {canEvaluate && !hasLeftReview && (
                        <button
                          onClick={() => setShowReviewForm((prev) => !prev)}
                          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                        >
                          {showReviewForm ? "Fermer" : "Ajouter une évaluation"}
                        </button>
                      )}
                    </div>

                    {canEvaluate && hasLeftReview && (
                      <p className="text-sm text-green-700">
                        Vous avez déjà évalué cette commande.
                      </p>
                    )}

                    {canEvaluate && showReviewForm && !hasLeftReview && (
                      <form onSubmit={submitReview} className="space-y-3">
                        <select
                          value={reviewRating}
                          onChange={(event) =>
                            setReviewRating(Number(event.target.value))
                          }
                          className="w-full rounded-lg border px-3 py-2"
                        >
                          {[1, 2, 3, 4, 5].map((value) => (
                            <option key={value} value={value}>
                              {value}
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

                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setShowReviewForm(false)}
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
                    )}

                    {reviewsError && (
                      <p className="text-sm text-red-600">{reviewsError}</p>
                    )}

                    {reviews.length === 0 ? (
                      <p className="text-sm text-gray-600">
                        Aucun avis pour le moment.
                      </p>
                    ) : (
                      reviews.map((review) => {
                        const reviewerName = sanitizeText(review.reviewerName);
                        const safeComment = sanitizeText(review.comment);

                        return (
                          <div
                            key={review.id}
                            className="rounded-lg border bg-white p-3"
                          >
                            <div className="flex items-start gap-3">
                              <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border border-neutral-200 bg-gray-100 text-sm font-semibold text-neutral-600">
                                {review.reviewerAvatarUrl ? (
                                  <img
                                    src={review.reviewerAvatarUrl}
                                    alt={`Avatar de ${
                                      review.reviewerName ?? "l'utilisateur"
                                    }`}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <span>{getInitials(review.reviewerName)}</span>
                                )}
                              </div>

                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  {review.reviewerId ? (
                                    <Link
                                      href={`/profile/${review.reviewerId}`}
                                      className="text-base font-semibold text-[#036BC3] hover:underline"
                                    >
                                      {reviewerName || "Utilisateur"}
                                    </Link>
                                  ) : (
                                    <p className="text-base font-semibold text-[#036BC3]">
                                      {reviewerName || "Utilisateur"}
                                    </p>
                                  )}
                                </div>

                                <div className="mt-1">
                                  <RatingStars rating={review.rating} size="sm" />
                                </div>

                                {safeComment && (
                                  <p className="mt-2 text-sm text-neutral-800">
                                    {safeComment}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </Protected>
  );
}
