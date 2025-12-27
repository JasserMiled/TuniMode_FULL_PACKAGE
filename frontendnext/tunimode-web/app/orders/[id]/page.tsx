"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Order } from "@/src/models/Order";
import { Protected } from "@/src/components/app/Protected";
import { useAuth } from "@/src/context/AuthContext";
import ListingCard from "@/src/components/ListingCard";
import { Listing } from "@/src/models/Listing";
import AppHeader from "@/src/components/AppHeader";
import { Review } from "@/src/models/Review";
import UserRatingLink from "@/src/components/UserRatingLink";
import RatingStars from "@/src/components/RatingStars";
import { ordersClient } from "@/src/services/ordersClient";
import { reviewsClient } from "@/src/services/reviewsClient";
import { useQuery } from "@tanstack/react-query";
import {
  clientOrdersQueryOptions,
  listingDetailQueryOptions,
  orderReviewsQueryOptions,
  sellerOrdersQueryOptions,
} from "@/src/services/queries";
import { queryKeys } from "@/src/services/queryKeys";
import { sanitizeText } from "@/src/utils/sanitize";

export default function OrderDetailPage() {
  type ListingWithReviews = Listing & {
    sellerRating?: number | null;
    sellerReviewsCount?: number | null;
  };
  const params = useParams<{ id: string }>();
  const { user } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [reviewsErrorMessage, setReviewsErrorMessage] = useState<string | null>(null);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const orderId = Number(params?.id);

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

  const sellerOrdersQuery = useQuery({
    ...sellerOrdersQueryOptions,
    enabled: user?.role === "seller",
  });

  const clientOrdersQuery = useQuery({
    ...clientOrdersQueryOptions,
    enabled: user?.role === "client",
  });

  const ordersList = useMemo(
    () => [...(clientOrdersQuery.data ?? []), ...(sellerOrdersQuery.data ?? [])],
    [clientOrdersQuery.data, sellerOrdersQuery.data]
  );

  const ordersError =
    (clientOrdersQuery.error as Error | undefined) ??
    (sellerOrdersQuery.error as Error | undefined) ??
    null;
  const loadingOrders = sellerOrdersQuery.isLoading || clientOrdersQuery.isLoading;
  const fetchError = ordersError ? extractError(ordersError) : null;
  const combinedError = error ?? fetchError;
  const order = useMemo(
    () => ordersList.find((o) => o.id === orderId) ?? null,
    [ordersList, orderId]
  );
  const orderNotFound = !order && !loadingOrders && !combinedError;

  const refetchOrders = () =>
    Promise.all([
      sellerOrdersQuery.refetch(),
      clientOrdersQuery.refetch(),
    ]);

  const listingQuery = useQuery({
    ...listingDetailQueryOptions(order?.listingId ?? null),
    queryKey: queryKeys.listing(order?.listingId ?? null),
    enabled: Boolean(order?.listingId),
  });

  const listing = (listingQuery.data ?? null) as ListingWithReviews | null;
  const isListingLoading = listingQuery.isFetching;
  const listingError = listingQuery.error
    ? resolveListingErrorMessage(extractError(listingQuery.error))
    : null;

  const reviewsQuery = useQuery({
    ...orderReviewsQueryOptions(order?.id ?? null),
    enabled: Boolean(order?.id),
  });
  const reviews = reviewsQuery.data ?? [];
  const reviewsError =
    reviewsErrorMessage ??
    (reviewsQuery.error ? extractError(reviewsQuery.error) : null);

  const statusLabel = (status: string) => {
    switch (status) {
      case "confirmed": return "Confirmée";
      case "shipped": return "Expédiée";
      case "delivered":
      case "delivred":
        return "Livrée";
      case "ready_for_pickup": return "À retirer";
      case "picked_up": return "Retirée";
      case "received": return "Reçue";
      case "completed": return "Terminée";
      case "cancelled": return "Annulée";
      case "refused": return "Refusée";
      case "receipt_refused":
      case "reception_refused":
        return "Réception refusée";
      default: return "En attente";
    }
  };

  const statusColor = (status: string) => {
    switch (status) {
      case "confirmed": return "bg-blue-100 text-blue-700";
      case "shipped": return "bg-purple-100 text-purple-700";
      case "delivered":
      case "delivred":
        return "bg-indigo-100 text-indigo-700";
      case "ready_for_pickup": return "bg-orange-100 text-orange-700";
      case "picked_up": return "bg-teal-100 text-teal-700";
      case "received": return "bg-green-100 text-green-700";
      case "completed": return "bg-emerald-100 text-emerald-700";
      case "cancelled":
      case "refused":
      case "receipt_refused":
      case "reception_refused":
        return "bg-red-100 text-red-700";
      default: return "bg-orange-100 text-orange-700";
    }
  };

  const formatAmount = (value?: number | null) => Number(value ?? 0).toFixed(2);

  const updateSellerStatus = async (status: string) => {
    if (!order) return;
    try {
      await ordersClient.updateSellerOrderStatus(order.id, status);
      await refetchOrders();
    } catch (e) {
      setError(extractError(e));
    }
  };

  const cancelClientOrder = async () => {
    if (!order) return;
    try {
      await ordersClient.cancelOrder(order.id);
      await refetchOrders();
    } catch (e) {
      setError(extractError(e));
    }
  };

  const clientReceptionAction = async (action: "receive" | "refuse") => {
    if (!order) return;
    try {
      if (action === "receive") {
        await ordersClient.confirmOrderReception(order.id);
      } else {
        await ordersClient.refuseOrderReception(order.id);
      }
      await refetchOrders();
    } catch (e) {
      setError(extractError(e));
    }
  };

const renderActions = () => {
  if (!order || !user?.role) return null;

  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <div className="flex flex-col gap-2 items-stretch">
      {children}
    </div>
  );

  /* ===================== */
  /* ===== SELLER ===== */
  /* ===================== */
  if (user.role === "seller") {
    switch (order.status) {
      case "pending":
        return (
          <Wrapper>
            <button
              onClick={() => updateSellerStatus("confirmed")}
              className="w-full bg-blue-600 text-white px-3 py-1.5 rounded-lg"
            >
              Confirmer
            </button>
            <button
              onClick={() => updateSellerStatus("cancelled")}
              className="w-full border border-red-500 text-red-600 px-3 py-1.5 rounded-lg"
            >
              Annuler
            </button>
          </Wrapper>
        );

      case "confirmed":
        return (
          <Wrapper>
            {order.receptionMode === "livraison" && (
              <button
                onClick={() => updateSellerStatus("shipped")}
                className="w-full bg-purple-600 text-white px-3 py-1.5 rounded-lg"
              >
                Marquer expédiée
              </button>
            )}

            {order.receptionMode === "retrait" && (
              <button
                onClick={() => updateSellerStatus("ready_for_pickup")}
                className="w-full border border-orange-500 text-orange-600 px-3 py-1.5 rounded-lg"
              >
                Mettre à retirer
              </button>
            )}

            <button
              onClick={() => updateSellerStatus("cancelled")}
              className="w-full border border-red-500 text-red-600 px-3 py-1.5 rounded-lg"
            >
              Annuler
            </button>
          </Wrapper>
        );

      case "shipped":
        return (
          <Wrapper>
            <button
              onClick={() => updateSellerStatus("delivered")}
              className="w-full bg-indigo-600 text-white px-3 py-1.5 rounded-lg"
            >
              Marquer livrée
            </button>
          </Wrapper>
        );

      case "delivered":
      case "delivred":
        return (
          <Wrapper>
            <button
              onClick={() => updateSellerStatus("receipt_refused")}
              className="w-full border border-red-500 text-red-600 px-3 py-1.5 rounded-lg"
            >
              Refus de réception
            </button>
          </Wrapper>
        );

      case "ready_for_pickup":
        return (
          <Wrapper>
            <button
              onClick={() => updateSellerStatus("picked_up")}
              className="w-full bg-teal-600 text-white px-3 py-1.5 rounded-lg"
            >
              Marquer retirée
            </button>

            <button
              onClick={() => updateSellerStatus("cancelled")}
              className="w-full border border-red-500 text-red-600 px-3 py-1.5 rounded-lg"
            >
              Annuler
            </button>
          </Wrapper>
        );

      case "picked_up":
        return (
          <Wrapper>
            <button
              onClick={() => updateSellerStatus("completed")}
              className="w-full bg-emerald-600 text-white px-3 py-1.5 rounded-lg"
            >
              Terminer
            </button>
          </Wrapper>
        );

      case "received":
        return (
          <Wrapper>
            <button
              onClick={() => updateSellerStatus("completed")}
              className="w-full bg-emerald-600 text-white px-3 py-1.5 rounded-lg"
            >
              Terminer
            </button>
            <button
              onClick={() => updateSellerStatus("receipt_refused")}
              className="w-full border border-red-500 text-red-600 px-3 py-1.5 rounded-lg"
            >
              Refus de réception
            </button>
          </Wrapper>
        );

      default:
        return null;
    }
  }

  /* ===================== */
  /* ===== CLIENT ===== */
  /* ===================== */
  if (user.role === "client") {
    switch (order.status) {
      case "pending":
        return (
          <Wrapper>
            <button
              onClick={cancelClientOrder}
              className="w-full border border-red-500 text-red-600 px-3 py-1.5 rounded-lg"
            >
              Annuler la commande
            </button>
          </Wrapper>
        );

      case "shipped":
        return (
          <Wrapper>
            <button
              onClick={() => clientReceptionAction("receive")}
              className="w-full bg-green-600 text-white px-3 py-1.5 rounded-lg"
            >
              Confirmer la réception
            </button>
          </Wrapper>
        );

      case "delivered":
      case "delivred":
        return (
          <Wrapper>
            <button
              onClick={() => clientReceptionAction("receive")}
              className="w-full bg-green-600 text-white px-3 py-1.5 rounded-lg"
            >
              Confirmer la réception
            </button>
            <button
              onClick={() => clientReceptionAction("refuse")}
              className="w-full border border-red-500 text-red-600 px-3 py-1.5 rounded-lg"
            >
              Refuser la réception
            </button>
          </Wrapper>
        );

      case "received":
        return (
          <Wrapper>
            <button
              onClick={() => clientReceptionAction("refuse")}
              className="w-full border border-red-500 text-red-600 px-3 py-1.5 rounded-lg"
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
  const safeOrderReference = sanitizeText(order?.orderReference);
  const safeListingReference = sanitizeText(listing?.referenceCode ?? order?.listingReferenceCode);
  const safeSellerName = sanitizeText(sellerName);
  const safeClientName = sanitizeText(order?.clientName);
  const safeOrderColor = sanitizeText(order?.color);
  const safeOrderSize = sanitizeText(order?.size);
  const isOfferOrder = order?.orderType === "OFFER_ORDER";
  const referenceTotal = order?.defaultTotalAmount ?? order?.totalAmount ?? 0;
  const proposedTotal = order?.proposedTotalAmount ?? order?.totalAmount ?? 0;
  const formattedOrderDate = order?.createdAt
    ? new Date(order.createdAt).toLocaleDateString("fr-FR")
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

  // 👉 Determine review target
  const isClient = user.role === "client";
  const targetType = isClient ? "SELLER" : "CLIENT";
  const targetId = isClient ? order.sellerId : order.clientId;

  if (!targetId) {
    setReviewsErrorMessage("Impossible de déterminer la cible de l’évaluation");
    return;
  }

  setIsSubmittingReview(true);

  try {
    await reviewsClient.submitReview({
      orderId: order.id,
      rating: normalizedRating,
      comment: reviewComment.trim() || undefined,
      targetType,
      targetId,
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
    <main className="bg-background text-foreground min-h-screen">
      <AppHeader />

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-4">
        {combinedError && <p className="text-red-600">{combinedError}</p>}
        {loadingOrders && <p>Chargement...</p>}
        {orderNotFound && <p className="text-red-600">Commande introuvable</p>}

        {order && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            {/* ===================== */}
            {/* COLONNE GAUCHE – LISTING */}
            {/* ===================== */}
<div className="md:col-span-1">
  <div className="bg-gray-50 rounded-2xl p-4 space-y-3">

    {listing && !listing.isDeleted ? (
<div className="flex justify-center md:justify-start">
  <div className="max-w-[240px] scale-[0.9] origin-top">
    <ListingCard listing={listing} />
  </div>
</div>
    ) : (
      <p className="text-sm text-gray-600">
        {listingError ??
          (isListingLoading ? "Chargement de l’annonce…" : "Annonce supprimée")}
      </p>
    )}

  </div>
</div>

            {/* ===================== */}
            {/* COLONNE DROITE */}
            {/* ===================== */}
            <div className="md:col-span-2">

<div className="bg-gray-50 p-6 rounded-2xl space-y-6">

                {/* ================================================= */}
                {/* INFOS + ACTIONS (BOUTONS À DROITE, items-start) */}
                {/* ================================================= */}
<div className="flex flex-col md:flex-row md:justify-between items-start gap-6">

                  {/* ===== INFOS (GAUCHE) ===== */}
                  <div className="space-y-3">

                    {/* Status */}
                    <div>
                      <span className="text-sm text-gray-600 mr-2">
                        Statut :
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor(
                          order.status
                        )}`}
                      >
                        {statusLabel(order.status)}
                      </span>
                      {isOfferOrder && (
                        <span className="ml-3 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
                          Offre
                        </span>
                      )}
                    </div>

                    {/* Infos verticales */}
                    <div className="space-y-1 text-sm text-gray-600">
					   {user?.role === "client" && sellerUserId && (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-gray-600">Vendeur :</span>

      <UserRatingLink
        userId={sellerUserId}
        fallbackName={safeSellerName}
        className="font-medium text-[#036BC3]"
      />

      {/* ⭐ Afficher étoiles UNIQUEMENT si avis > 0 */}
{sellerReviewsCount > 0 && (
  <>
    <RatingStars
      rating={sellerRating}
      size="sm"
    />
    <span className="text-xs text-gray-500">
      ({sellerReviewsCount} avis)
    </span>
  </>
)}
    </div>
  )}
                      <p>
                        Référence commande :{" "}
                        <span className="text-gray-800 font-medium">
                          {safeOrderReference || "—"}
                        </span>
                      </p>
                      <p>
                        Référence annonce :{" "}
                        <span className="text-gray-800 font-medium">
                          {safeListingReference || "—"}
                        </span>
                      </p>
                      <p>
                        Date de commande :{" "}
                        <span className="text-gray-800 font-medium">
                          {formattedOrderDate || "—"}
                        </span>
                      </p>
                      <p>
                        Type :{" "}
                        <span className="text-gray-800 font-medium">
                          {isOfferOrder ? "Offre" : "Classique"}
                        </span>
                      </p>

                      <p>
                        Total par défaut :{" "}
                        <span className="text-gray-800 font-medium">
                          {formatAmount(referenceTotal)} DT
                        </span>
                      </p>
                      {isOfferOrder && (
                        <p>
                          Prix proposé :{" "}
                          <span className="text-gray-800 font-medium">
                            {formatAmount(proposedTotal)} DT
                          </span>
                        </p>
                      )}
                      <p>
                        Total final :{" "}
                        <span className="text-gray-800 font-medium">
                          {formatAmount(order.totalAmount)} DT
                        </span>
                      </p>
                      <p>
                        Quantité :{" "}
                        <span className="text-gray-800 font-medium">
                          {order.quantity}
                        </span>
                      </p>
                      <p>
                        Mode :{" "}
                        <span className="text-gray-800 font-medium">
                          {order.receptionMode === "livraison"
                            ? "Livraison"
                            : "Retrait"}
                        </span>
                      </p>
                      <p>
                        Couleur :{" "}
                        <span className="text-gray-800 font-medium">
                          {safeOrderColor || "—"}
                        </span>
                      </p>
                      <p>
                        Taille :{" "}
                        <span className="text-gray-800 font-medium">
                          {safeOrderSize || "—"}
                        </span>
                      </p>
					


                    </div>
                  </div>

                  {/* ===== ACTIONS (DROITE – ZONE ROUGE) ===== */}
<div className="flex flex-col gap-2 w-full md:min-w-[180px] md:w-auto">
  {renderActions()}
</div>
                </div>

                {/* ===================== */}
                {/* ÉVALUATIONS */}
                {/* ===================== */}
                <div className="border-t pt-4 space-y-3">

                  <div className="flex items-center justify-between">
                    <p className="font-semibold">Évaluations</p>

                    {canEvaluate && !hasLeftReview && (
                      <button
                        onClick={() =>
                          setShowReviewForm((p) => !p)
                        }
                        className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
                      >
                        {showReviewForm
                          ? "Fermer"
                          : "Ajouter une évaluation"}
                      </button>
                    )}
                  </div>

                  {canEvaluate && hasLeftReview && (
                    <p className="text-sm text-green-700">
                      Vous avez déjà évalué cette commande.
                    </p>
                  )}

                  {canEvaluate &&
                    showReviewForm &&
                    !hasLeftReview && (
                      <form
                        onSubmit={submitReview}
                        className="space-y-3"
                      >
                        <select
                          value={reviewRating}
                          onChange={(e) =>
                            setReviewRating(Number(e.target.value))
                          }
                          className="w-full rounded-lg border px-3 py-2"
                        >
                          {[1, 2, 3, 4, 5].map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>

                        <textarea
                          value={reviewComment}
                          onChange={(e) =>
                            setReviewComment(e.target.value)
                          }
                          rows={4}
                          className="w-full rounded-lg border px-3 py-2"
                          placeholder="Votre avis"
                          required
                        />

                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setShowReviewForm(false)
                            }
                            className="px-4 py-2 rounded-lg border"
                          >
                            Annuler
                          </button>
                          <button
                            type="submit"
                            disabled={isSubmittingReview}
                            className="px-4 py-2 rounded-lg bg-blue-600 text-white disabled:opacity-60"
                          >
                            {isSubmittingReview
                              ? "Envoi..."
                              : "Envoyer"}
                          </button>
                        </div>
                      </form>
                    )}

                  {reviewsError && (
                    <p className="text-sm text-red-600">
                      {reviewsError}
                    </p>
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
                        className="border rounded-lg p-3 bg-white"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-12 h-12 rounded-full bg-gray-100 border border-neutral-200 flex items-center justify-center overflow-hidden text-sm font-semibold text-neutral-600">
                            {review.reviewerAvatarUrl ? (
                              <img
                                src={review.reviewerAvatarUrl}
                                alt={`Avatar de ${review.reviewerName ?? "l'utilisateur"}`}
                                className="w-full h-full object-cover"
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
                                  className="font-semibold text-base text-[#036BC3] hover:underline"
                                >
                                  {reviewerName || "Utilisateur"}
                                </Link>
                              ) : (
                                <p className="font-semibold text-base text-[#036BC3]">
                                  {reviewerName || "Utilisateur"}
                                </p>
                              )}
                            </div>

                            <div className="mt-1">
                              <RatingStars rating={review.rating} size="sm" />
                            </div>

                            {safeComment && (
                              <p className="text-sm mt-2 text-neutral-800">
                                {safeComment}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    )})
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
