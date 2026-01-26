const express = require("express");
const { z } = require("zod");
const { validate } = require("../middleware/validation");
const { authRequired, requireRole, requireNotBlocked } = require("../middleware/auth");
const db = require("../db");
const { parsePaginationParams } = require("../utils/pagination");
const { updateOrderStatus } = require("../services/orderService");
const { InMemoryOrderRepository } = require("../services/orderRepository");
const { OrderService } = require("../services/orderWorkflowService");
const { createOrderWithItems } = require("../services/orderCreationService");
const { sendOrderCreationNotifications } = require("../services/orderNotificationService");

const router = express.Router();
const orderRepository = new InMemoryOrderRepository();
const orderService = new OrderService({ orderRepository });

const toPositiveInt = z.preprocess((val) => {
  const num = Number(val);
  return Number.isNaN(num) ? val : num;
}, z.number().int().positive());

const toPositiveNumber = z.preprocess((val) => {
  const num = Number(val);
  return Number.isNaN(num) ? val : Number(num.toFixed(2));
}, z.number().positive());

const createOrderSchema = z
  .object({
    variant_id: toPositiveInt,
    quantity: toPositiveInt,
    reception_mode: z.enum(["retrait", "livraison"]),
    payment_mode: z.enum(["main_propre", "en_ligne"]),
    shipping_address: z.string().trim().optional(),
    phone: z.string().trim().optional(),
    buyer_note: z.string().trim().optional(),
    order_type: z.enum(["STANDARD_ORDER", "OFFER_ORDER"]).optional(),
    proposed_total_amount: toPositiveNumber.optional(),
  })
  .strict();

const transitionSchema = z.object({
  action: z.enum([
    "confirm",
    "cancel",
    "refuse",
    "ship",
    "ready_for_pickup",
    "mark_picked_up",
    "mark_delivered",
    "mark_received",
    "complete",
    "returned",
  ]),
  actor: z.enum(["seller", "buyer"]),
});

const statusUpdateSchema = z.object({
  status: z.string().min(1),
});

const buildOrdersQuery = ({ filter }) => `
  SELECT
    so.id,
    so.order_id,
    so.seller_user_id AS seller_id,
    o.client_user_id AS client_id,
    o.reference AS order_reference,
    so.reference AS seller_order_reference,
    so.order_type,
    so.shipping_price,
    so.subtotal_products,
    so.total_amount,
    so.status,
    so.reception_mode,
    so.shipping_address,
    so.phone,
    so.offer_id,
    o.created_at,
    COALESCE(
      seller_profile.shop_name,
      NULLIF(CONCAT_WS(' ', seller_user.first_name, seller_user.last_name), ''),
      seller_user.email,
      CONCAT('Vendeur #', so.seller_user_id)
    ) AS seller_name,
    COALESCE(
      client_profile.profile_name,
      NULLIF(CONCAT_WS(' ', client_user.first_name, client_user.last_name), ''),
      client_user.email,
      CONCAT('Client #', o.client_user_id)
    ) AS client_name,
    MIN(l.id) AS listing_id,
    COALESCE(MIN(l.title), 'Annonce supprimée') AS listing_title,
    MIN(l.reference_code) AS listing_reference_code,
    json_agg(
      json_build_object(
        'variant_id', oi.variant_id,
        'listing_id', l.id,
        'listing_title', COALESCE(l.title, 'Annonce supprimée'),
        'listing_reference_code', l.reference_code,
        'quantity', oi.quantity,
        'unit_price', oi.unit_price,
        'total_price', oi.total_price,
        'color',
          CASE
            WHEN color.id IS NULL THEN NULL
            ELSE json_build_object(
              'id', color.id,
              'name', color.name,
              'hex_code', color.hex_code
            )
          END,
        'size', lv.size
      )
      ORDER BY oi.id
    ) AS items
  FROM seller_orders so
  JOIN orders o ON o.id = so.order_id
  JOIN order_items oi ON oi.seller_order_id = so.id
  JOIN listing_variants lv ON lv.id = oi.variant_id
  JOIN listings l ON l.id = lv.listing_id
  LEFT JOIN colors color ON color.id = lv.color_id
  LEFT JOIN sellers seller_profile
    ON seller_profile.id = so.seller_user_id
    OR seller_profile.user_id = so.seller_user_id
  LEFT JOIN users seller_user
    ON seller_user.id = COALESCE(seller_profile.user_id, so.seller_user_id)
  LEFT JOIN users client_user ON client_user.id = o.client_user_id
  LEFT JOIN clients client_profile ON client_profile.user_id = o.client_user_id
  WHERE ${filter}
  GROUP BY
    so.id,
    o.id,
    seller_profile.shop_name,
    seller_user.first_name,
    seller_user.last_name,
    seller_user.email,
    client_profile.profile_name,
    client_user.first_name,
    client_user.last_name,
    client_user.email
  ORDER BY o.created_at DESC, so.id DESC
  LIMIT $2 OFFSET $3
`;

const buildOrdersCountQuery = ({ filter }) => `
  SELECT COUNT(*)::INT AS count
  FROM seller_orders so
  JOIN orders o ON o.id = so.order_id
  WHERE ${filter}
`;

const buildOrderDetailQuery = ({ filter }) => `
  SELECT
    so.id,
    so.order_id,
    so.seller_user_id AS seller_id,
    o.client_user_id AS client_id,
    o.reference AS order_reference,
    so.reference AS seller_order_reference,
    so.order_type,
    so.shipping_price,
    so.subtotal_products,
    so.total_amount,
    so.status,
    so.reception_mode,
    so.shipping_address,
    so.phone,
    so.offer_id,
    o.created_at,
    COALESCE(
      seller_profile.shop_name,
      NULLIF(CONCAT_WS(' ', seller_user.first_name, seller_user.last_name), ''),
      seller_user.email,
      CONCAT('Vendeur #', so.seller_user_id)
    ) AS seller_name,
    COALESCE(
      client_profile.profile_name,
      NULLIF(CONCAT_WS(' ', client_user.first_name, client_user.last_name), ''),
      client_user.email,
      CONCAT('Client #', o.client_user_id)
    ) AS client_name,
    MIN(l.id) AS listing_id,
    COALESCE(MIN(l.title), 'Annonce supprimée') AS listing_title,
    MIN(l.reference_code) AS listing_reference_code,
    json_agg(
      json_build_object(
        'variant_id', oi.variant_id,
        'listing_id', l.id,
        'listing_title', COALESCE(l.title, 'Annonce supprimée'),
        'listing_reference_code', l.reference_code,
        'quantity', oi.quantity,
        'unit_price', oi.unit_price,
        'total_price', oi.total_price,
        'color',
          CASE
            WHEN color.id IS NULL THEN NULL
            ELSE json_build_object(
              'id', color.id,
              'name', color.name,
              'hex_code', color.hex_code
            )
          END,
        'size', lv.size
      )
      ORDER BY oi.id
    ) AS items
  FROM seller_orders so
  JOIN orders o ON o.id = so.order_id
  JOIN order_items oi ON oi.seller_order_id = so.id
  JOIN listing_variants lv ON lv.id = oi.variant_id
  JOIN listings l ON l.id = lv.listing_id
  LEFT JOIN colors color ON color.id = lv.color_id
  LEFT JOIN sellers seller_profile
    ON seller_profile.id = so.seller_user_id
    OR seller_profile.user_id = so.seller_user_id
  LEFT JOIN users seller_user
    ON seller_user.id = COALESCE(seller_profile.user_id, so.seller_user_id)
  LEFT JOIN users client_user ON client_user.id = o.client_user_id
  LEFT JOIN clients client_profile ON client_profile.user_id = o.client_user_id
  WHERE ${filter}
  GROUP BY
    so.id,
    o.id,
    seller_profile.shop_name,
    seller_user.first_name,
    seller_user.last_name,
    seller_user.email,
    client_profile.profile_name,
    client_user.first_name,
    client_user.last_name,
    client_user.email
  ORDER BY o.created_at DESC, so.id DESC
  LIMIT 1
`;

/* ============================================================
   POST /api/orders
   Example body: {}
============================================================ */
router.post(
  "/",
  authRequired,
  requireRole("client"),
  requireNotBlocked("client"),
  validate(createOrderSchema),
  async (req, res) => {
    try {
      const variantId = Number(req.body.variant_id);
      const quantity = Number(req.body.quantity);

      const { rows } = await db.query(
        `
        SELECT lv.id AS variant_id,
               lv.color_id AS variant_color_id,
               lv.size AS variant_size,
               c.name AS variant_color_name,
               c.hex_code AS variant_color_hex_code,
               lv.listing_id,
               l.seller_id,
               l.title,
               l.reference_code,
               l.price,
               l.delivery_available AS shipping_enabled,
               l.status
        FROM listing_variants lv
        JOIN listings l ON l.id = lv.listing_id
        LEFT JOIN colors c ON c.id = lv.color_id
        WHERE lv.id = $1
        `,
        [variantId]
      );

      const variant = rows[0];
      if (!variant) {
        return res.status(404).json({ message: "Variante introuvable" });
      }

      if (variant.status && variant.status !== "active") {
        return res.status(400).json({
          message: "Cette annonce n'est pas disponible pour commande.",
        });
      }

      const items = [{ variant_id: variantId, quantity }];
      const variantsById = new Map([[variantId, variant]]);
      const deliveryModes = { [variantId]: req.body.reception_mode };
      const deliveryAddresses = {
        [variantId]: req.body.shipping_address,
      };
      const deliveryPhones = { [variantId]: req.body.phone };
      const paymentModes = { [variantId]: req.body.payment_mode };

      const { sellerOrders } = await createOrderWithItems({
        clientId: req.user.id,
        items,
        variantsById,
        deliveryModes,
        deliveryAddresses,
        deliveryPhones,
        paymentModes,
        orderType: req.body.order_type ?? "STANDARD_ORDER",
      });

      try {
        await sendOrderCreationNotifications({
          buyerId: req.user.id,
          buyerEmail: req.user.email,
          sellerOrders,
        });
      } catch (notifyError) {
        console.error("Order creation email failed", notifyError);
      }

      res.status(201).json({ orders: sellerOrders });
    } catch (err) {
      if (err?.status) {
        return res.status(err.status).json({ message: err.message });
      }
      console.error(err);
      res.status(500).json({ message: "Erreur serveur" });
    }
  }
);

/* ============================================================
   GET /api/orders/buyer
   List orders for authenticated client
============================================================ */
router.get(
  "/buyer",
  authRequired,
  requireRole("client"),
  async (req, res) => {
    try {
      const { page, limit, offset } = parsePaginationParams(req.query);
      const filter = "o.client_user_id = $1";
      const ordersQuery = buildOrdersQuery({ filter });
      const countQuery = buildOrdersCountQuery({ filter });

      const [ordersRes, countRes] = await Promise.all([
        db.query(ordersQuery, [req.user.id, limit, offset]),
        db.query(countQuery, [req.user.id]),
      ]);

      const total = Number(countRes.rows[0]?.count) || 0;

      res.json({
        data: ordersRes.rows,
        total,
        page,
        pageSize: limit,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Erreur serveur" });
    }
  }
);

/* ============================================================
   GET /api/orders/me/seller
   List orders for authenticated seller
============================================================ */
router.get(
  "/me/seller",
  authRequired,
  requireRole("seller"),
  async (req, res) => {
    try {
      const { page, limit, offset } = parsePaginationParams(req.query);
      const filter = "so.seller_user_id = $1";
      const ordersQuery = buildOrdersQuery({ filter });
      const countQuery = buildOrdersCountQuery({ filter });

      const [ordersRes, countRes] = await Promise.all([
        db.query(ordersQuery, [req.user.id, limit, offset]),
        db.query(countQuery, [req.user.id]),
      ]);

      const total = Number(countRes.rows[0]?.count) || 0;

      res.json({
        data: ordersRes.rows,
        total,
        page,
        pageSize: limit,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Erreur serveur" });
    }
  }
);

/* ============================================================
   GET /api/orders/:id
   Fetch order details for authenticated client or seller
============================================================ */
router.get(
  "/:id",
  authRequired,
  requireRole("client", "seller"),
  async (req, res) => {
    try {
      const orderId = Number(req.params.id);
      if (!Number.isInteger(orderId) || orderId <= 0) {
        return res
          .status(400)
          .json({ message: "Order id must be a positive integer." });
      }

      const filter =
        req.user.role === "seller"
          ? "so.id = $1 AND so.seller_user_id = $2"
          : "so.id = $1 AND o.client_user_id = $2";

      const orderQuery = buildOrderDetailQuery({ filter });
      const { rows } = await db.query(orderQuery, [orderId, req.user.id]);

      if (!rows.length) {
        return res.status(404).json({ message: "Commande introuvable." });
      }

      return res.json(rows[0]);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: "Erreur serveur" });
    }
  }
);

/* ============================================================
   PATCH /api/orders/:id/status
============================================================ */
router.patch(
  "/:id/status",
  authRequired,
  requireRole("client", "seller"),
  requireNotBlocked("seller"),
  validate(statusUpdateSchema),
  async (req, res) => {
    try {
      const orderId = Number(req.params.id);
      if (!Number.isInteger(orderId) || orderId <= 0) {
        return res
          .status(400)
          .json({ message: "Order id must be a positive integer." });
      }

      const order = await updateOrderStatus({
        orderId,
        nextStatus: req.body.status,
        role: req.user.role,
        userId: req.user.id,
      });

      res.json(order);
    } catch (err) {
      if (err?.status) {
        return res.status(err.status).json({ message: err.message });
      }
      console.error(err);
      res.status(500).json({ message: "Erreur serveur" });
    }
  }
);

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
