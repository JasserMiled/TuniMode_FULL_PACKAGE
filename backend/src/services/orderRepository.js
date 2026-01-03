const { Order } = require("../domain/order");

class InMemoryOrderRepository {
  constructor() {
    this.orders = new Map();
    this.nextId = 1;
  }

  create() {
    const order = new Order({ id: this.nextId++ });
    this.orders.set(order.id, order);
    return order;
  }

  findById(orderId) {
    return this.orders.get(orderId) || null;
  }

  save(order) {
    this.orders.set(order.id, order);
    return order;
  }
}

module.exports = {
  InMemoryOrderRepository,
};
