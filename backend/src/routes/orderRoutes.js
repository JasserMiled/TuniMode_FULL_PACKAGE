const express = require("express");
const { z } = require("zod");
const { validate } = require("../middleware/validation");
const { InMemoryOrderRepository } = require("../services/orderRepository");
const { OrderService } = require("../services/orderWorkflowService");

const router = express.Router();
const orderRepository = new InMemoryOrderRepository();
const orderService = new OrderService({ orderRepository });

const createOrderSchema = z.object({}).strict();

const transitionSchema = z.object({
  action: z.enum([
    "confirm",
    "cancel",
    "ship",
    "ready_for_pickup",
    "mark_picked_up",
    "mark_delivered",
    "mark_received",
    "complete",
    "refuse_reception",
  ]),
  actor: z.enum(["seller", "buyer"]),
});

/* ============================================================
   POST /api/orders
   Example body: {}
============================================================ */
router.post("/", validate(createOrderSchema), (req, res, next) => {
  try {
    const order = orderService.createOrder();
    res.status(201).json({
      id: order.id,
      state: order.state,
      history: order.history,
    });
  } catch (err) {
    next(err);
  }
});

/* ============================================================
   POST /api/orders/:id/transition
   Example body:
   {
     "action": "confirm",
     "actor": "seller"
   }
============================================================ */
router.post("/:id/transition", validate(transitionSchema), (req, res, next) => {
  try {
    const orderId = Number(req.params.id);
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({ message: "Order id must be a positive integer." });
    }

    const order = orderService.transition(orderId, req.body.action, req.body.actor);
    res.json({
      id: order.id,
      state: order.state,
      history: order.history,
    });
  } catch (err) {
    next(err);
  }
});

// Error handler for this router to surface clean messages.
router.use((err, req, res, next) => {
  if (err && err.status) {
    return res.status(err.status).json({ message: err.message });
  }
  return next(err);
});

module.exports = router;
