const OrderState = Object.freeze({
  PENDING: "pending",
  CONFIRMED: "confirmed",
  READY_FOR_PICKUP: "ready_for_pickup",
  SHIPPED: "shipped",
  PICKED_UP: "picked_up",
  DELIVERED: "delivered",
  RECEIVED: "received",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
  REFUSED: "refused",
  RETURNED: "returned",
});

const TERMINAL_STATES = new Set([
  OrderState.COMPLETED,
  OrderState.CANCELLED,
  OrderState.REFUSED,
  OrderState.RETURNED,
]);

/**
 * Explicit, readable transition map.
 * Each action specifies the next state and which actors can trigger it.
 */
const ORDER_TRANSITIONS = Object.freeze({
  [OrderState.PENDING]: {
    confirm: { nextState: OrderState.CONFIRMED, actors: ["seller"] },
    refuse: { nextState: OrderState.REFUSED, actors: ["seller"] },
    cancel: { nextState: OrderState.CANCELLED, actors: ["seller"] },
  },
  [OrderState.CONFIRMED]: {
    ship: { nextState: OrderState.SHIPPED, actors: ["seller"] },
    ready_for_pickup: { nextState: OrderState.READY_FOR_PICKUP, actors: ["seller"] },
    cancel: { nextState: OrderState.CANCELLED, actors: ["seller"] },
  },
  [OrderState.READY_FOR_PICKUP]: {
    mark_picked_up: { nextState: OrderState.PICKED_UP, actors: ["seller"] },
    cancel: { nextState: OrderState.CANCELLED, actors: ["seller"] },
  },
  [OrderState.PICKED_UP]: {
    complete: { nextState: OrderState.COMPLETED, actors: ["seller"] },
  },
  [OrderState.SHIPPED]: {
    mark_delivered: { nextState: OrderState.DELIVERED, actors: ["seller"] },
    mark_received: { nextState: OrderState.RECEIVED, actors: ["buyer"] },
    returned: { nextState: OrderState.RETURNED, actors: ["seller", "buyer"] },
  },
  [OrderState.DELIVERED]: {
    mark_received: { nextState: OrderState.RECEIVED, actors: ["buyer"] },
    returned: { nextState: OrderState.RETURNED, actors: ["seller", "buyer"] },
    complete: { nextState: OrderState.COMPLETED, actors: ["seller"] },
  },
  [OrderState.RECEIVED]: {
    complete: { nextState: OrderState.COMPLETED, actors: ["seller"] },
    returned: { nextState: OrderState.RETURNED, actors: ["seller"] },
  },
});

module.exports = {
  OrderState,
  ORDER_TRANSITIONS,
  TERMINAL_STATES,
};
