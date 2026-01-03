const { OrderState, ORDER_TRANSITIONS, TERMINAL_STATES } = require("../domain/orderState");
const {
  InvalidTransitionError,
  OrderNotFoundError,
  TerminalStateError,
} = require("../errors/orderErrors");

class OrderService {
  constructor({ orderRepository }) {
    this.orderRepository = orderRepository;
  }

  createOrder() {
    return this.orderRepository.create();
  }

  transition(orderId, action, actor) {
    const order = this.orderRepository.findById(orderId);
    if (!order) {
      throw new OrderNotFoundError(orderId);
    }

    if (TERMINAL_STATES.has(order.state)) {
      throw new TerminalStateError(order.state);
    }

    const currentTransitions = ORDER_TRANSITIONS[order.state] || {};
    const transition = currentTransitions[action];

    if (!transition) {
      throw new InvalidTransitionError(
        `Action "${action}" is not allowed from state "${order.state}".`
      );
    }

    if (!transition.actors.includes(actor)) {
      throw new InvalidTransitionError(
        `Actor "${actor}" cannot perform action "${action}" from state "${order.state}".`
      );
    }

    const previousState = order.state;
    order.state = transition.nextState;
    order.history.push({
      previousState,
      newState: order.state,
      actor,
      timestamp: new Date().toISOString(),
    });

    this.orderRepository.save(order);
    return order;
  }
}

module.exports = {
  OrderService,
  OrderState,
};
