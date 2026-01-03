class OrderNotFoundError extends Error {
  constructor(orderId) {
    super(`Order ${orderId} not found`);
    this.name = "OrderNotFoundError";
    this.status = 404;
  }
}

class InvalidTransitionError extends Error {
  constructor(message) {
    super(message);
    this.name = "InvalidTransitionError";
    this.status = 400;
  }
}

class TerminalStateError extends Error {
  constructor(state) {
    super(`Order is already in terminal state: ${state}`);
    this.name = "TerminalStateError";
    this.status = 409;
  }
}

module.exports = {
  OrderNotFoundError,
  InvalidTransitionError,
  TerminalStateError,
};
