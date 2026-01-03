const { OrderState } = require("./orderState");

class Order {
  constructor({ id, state = OrderState.PENDING, history = [] }) {
    this.id = id;
    this.state = state;
    this.history = history;
  }
}

module.exports = {
  Order,
};
