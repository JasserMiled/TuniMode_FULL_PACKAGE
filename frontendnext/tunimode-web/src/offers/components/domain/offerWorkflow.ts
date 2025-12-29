import type { Offer } from "@/src/models/Offer";

export type OfferStatus =
  | "OFFER_REJECTED"
  | "OFFER_EXPIRED"
  | "OFFER_ACCEPTED"
  | "OFFER_SUBMITTED"
  | "COUNTER_OFFER_SENT"
  | "WAITING_FOR_BUYER_CONFIRMATION"
  | "ORDER_CREATED";

export type OfferRole = "buyer" | "seller";

export type OfferAction = {
  id: string;
  label: string;
  variant: "primary" | "danger" | "secondary";
  handler: "accept" | "reject" | "confirm" | "counter";
};

const RESPONDABLE_STATUSES: OfferStatus[] = [
  "OFFER_SUBMITTED",
  "COUNTER_OFFER_SENT",
  "WAITING_FOR_BUYER_CONFIRMATION",
];

const TERMINAL_STATUSES: OfferStatus[] = ["OFFER_REJECTED", "OFFER_EXPIRED"];

export function normalizeStatus(status?: string | null): OfferStatus {
  switch (status) {
    case "OFFER_REJECTED":
    case "OFFER_EXPIRED":
    case "OFFER_ACCEPTED":
    case "OFFER_SUBMITTED":
    case "COUNTER_OFFER_SENT":
    case "WAITING_FOR_BUYER_CONFIRMATION":
    case "ORDER_CREATED":
      return status;
    default:
      return "OFFER_SUBMITTED";
  }
}

function isAwaitingResponse(offer: Offer, userId?: number) {
  const status = normalizeStatus(offer.status);

  return (
    offer.lastSenderId === userId &&
    (status === "COUNTER_OFFER_SENT" || status === "OFFER_SUBMITTED")
  );
}

export function getVisibleOfferActions(
  offer: Offer,
  role: OfferRole,
  userId?: number
): OfferAction[] {
  const status = normalizeStatus(offer.status);

  if (TERMINAL_STATUSES.includes(status)) {
    return [];
  }

  const actions: OfferAction[] = [];

  if (role === "buyer" && status === "OFFER_ACCEPTED") {
    actions.push({
      id: "confirm",
      label: "Confirmer",
      variant: "primary",
      handler: "confirm",
    });
  }

  const canRespond =
    RESPONDABLE_STATUSES.includes(status) && !isAwaitingResponse(offer, userId);

  if (canRespond) {
    actions.push(
      {
        id: "accept",
        label: "Accepter",
        variant: "primary",
        handler: "accept",
      },
      {
        id: "reject",
        label: "Refuser",
        variant: "danger",
        handler: "reject",
      },
      {
        id: "counter",
        label: "Contre-offre",
        variant: "secondary",
        handler: "counter",
      }
    );
  }

  return actions;
}

export function getWaitingLabel(offer: Offer, userId?: number): string | null {
  const status = normalizeStatus(offer.status);

  if (
    offer.lastSenderId !== userId ||
    !RESPONDABLE_STATUSES.includes(status) ||
    status === "WAITING_FOR_BUYER_CONFIRMATION"
  ) {
    return null;
  }

  return offer.lastSenderId === offer.buyerId
    ? "En attente de la réponse du vendeur"
    : "En attente de la réponse du client";
}
