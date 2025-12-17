const express = require("express");
const db = require("../db");
const { authRequired, requireRole } = require("../middleware/auth");
const { notifyBuyer, notifySeller } = require("../services/emailService");
const { generateOrderReference } = require("../services/orderReferenceService");

const router = express.Router();

// compat frontend (client_id attendu)
const addClientAlias = (order) => ({ ...order, client_id: order.buyer_id });

/* ============================================================
   POST /api/orders
   Client crée une commande
============================================================ */
router.post("/", authRequired, requireRole("client"), async (req, res) => {
  let transactionStarted = false;
  try {
    const {
      listing_id,
      quantity,
      reception_mode,
      buyer_note,
      color,
      size,
      shipping_address,
      phone,
    } = req.body;

    if (!listing_id) {
      return res.status(400).json({ message: "listing_id requis" });
    }

    const listingRes = await db.query(
      "SELECT id, seller_id, price, title, colors, sizes, reference_code FROM listings WHERE id = $1",
      [listing_id]
    );
    const listing = listingRes.rows[0];

    if (!listing) {
      return res.status(404).json({ message: "Annonce introuvable" });
    }

    const normalizedQuantity = Math.max(1, Number(quantity) || 1);
    const normalizedMode =
      String(reception_mode).toLowerCase() === "livraison"
        ? "livraison"
        : "retrait";

    if (normalizedMode === "livraison") {
      if (!shipping_address || !phone) {
        return res
          .status(400)
          .json({ message: "Adresse et téléphone requis pour la livraison" });
      }
    }

    if (color && Array.isArray(listing.colors)) {
      const allowed = listing.colors.map((c) => c.toLowerCase());
      if (!allowed.includes(String(color).toLowerCase())) {
        return res.status(400).json({ message: "Couleur indisponible" });
      }
    }

    if (size && Array.isArray(listing.sizes)) {
      const allowed = listing.sizes.map((s) => s.toLowerCase());
      if (!allowed.includes(String(size).toLowerCase())) {
        return res.status(400).json({ message: "Taille indisponible" });
      }
    }

    const total = Number(listing.price) * normalizedQuantity;
    await db.query("BEGIN");
    transactionStarted = true;

    const orderRes = await db.query(
      `
      INSERT INTO orders
      (buyer_id, seller_id, listing_id, listing_title, listing_reference_code,
       quantity, total_amount, reception_mode, shipping_address, phone, color, size, buyer_note)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
      RETURNING *
      `,
      [
        req.user.id,
        listing.seller_id, // ✅ users.id
        listing.id,
        listing.title,
        listing.reference_code || null,
        normalizedQuantity,
        total,
        normalizedMode,
        normalizedMode === "livraison" ? shipping_address : null,
        normalizedMode === "livraison" ? phone : null,
        color || null,
        size || null,
        buyer_note || null,
      ]
    );

    const createdOrder = orderRes.rows[0];
    const reference = generateOrderReference({
      orderId: createdOrder.id,
      sellerId: listing.seller_id,
      clientId: req.user.id,
      createdAt: createdOrder.created_at,
    });

    const withReferenceRes = await db.query(
      `UPDATE orders SET reference = $1 WHERE id = $2 RETURNING *`,
      [reference, createdOrder.id]
    );

    await db.query("COMMIT");
    transactionStarted = false;

    const order = addClientAlias({
      ...withReferenceRes.rows[0],
      listing_reference_code: listing.reference_code,
    });

    // Emails
    const buyerEmailRes = await db.query(
      "SELECT email FROM users WHERE id = $1",
      [req.user.id]
    );
    const sellerEmailRes = await db.query(
      "SELECT email FROM users WHERE id = $1",
      [listing.seller_id]
    );

    const buyerEmail = buyerEmailRes.rows[0]?.email;
    const sellerEmail = sellerEmailRes.rows[0]?.email;

    try {
      if (buyerEmail) await notifyBuyer(order, listing.title, buyerEmail);
      if (sellerEmail) await notifySeller(order, listing.title, sellerEmail);
    } catch (e) {
      console.warn("Email error:", e);
    }

    res.status(201).json(order);
  } catch (err) {
    console.error(err);
    try {
      if (transactionStarted) {
        await db.query("ROLLBACK");
      }
    } catch (rollbackErr) {
      console.error("Erreur lors du ROLLBACK", rollbackErr);
    }
    res.status(500).json({ message: "Erreur serveur" });
  }
});

/* ============================================================
   GET client orders
============================================================ */
const getClientOrders = async (buyerId) => {
  const result = await db.query(
    `
    SELECT o.*,
           COALESCE(o.listing_title, l.title, 'Annonce supprimée') AS listing_title,
           COALESCE(o.listing_reference_code, l.reference_code) AS listing_reference_code
    FROM orders o
    LEFT JOIN listings l ON o.listing_id = l.id
    WHERE o.buyer_id = $1
    ORDER BY o.created_at DESC
    `,
    [buyerId]
  );

  return result.rows.map(addClientAlias);
};

router.get("/buyer", authRequired, requireRole("client"), async (req, res) => {
  try {
    res.json(await getClientOrders(req.user.id));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

router.get("/me/client", authRequired, requireRole("client"), async (req, res) => {
  try {
    res.json(await getClientOrders(req.user.id));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// legacy
router.get("/me/buyer", authRequired, requireRole("client"), async (req, res) => {
  try {
    res.json(await getClientOrders(req.user.id));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

/* ============================================================
   GET seller orders (UNIFIÉ users)
============================================================ */
router.get("/me/seller", authRequired, requireRole("seller"), async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await db.query(
      `
      SELECT o.*,
             COALESCE(o.listing_title, l.title, 'Annonce supprimée') AS listing_title,
             COALESCE(o.listing_reference_code, l.reference_code) AS listing_reference_code
      FROM orders o
      LEFT JOIN listings l ON o.listing_id = l.id
      WHERE o.seller_id = $1
      ORDER BY o.created_at DESC
      `,
      [userId]
    );

    res.json(result.rows.map(addClientAlias));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

/* ============================================================
   PATCH order status
============================================================ */
router.patch("/:id/status", authRequired, async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const rawStatus = String(req.body.status || "").toLowerCase();

    const allowedStatuses = [
      "pending",
      "confirmed",
      "shipped",
      "delivred",
      "ready_for_pickup",
      "picked_up",
      "received",
      "reception_refused",
      "completed",
      "cancelled",
    ];

    const statusAliases = {
      delivered: "delivred",
      livré: "delivred",
      livree: "delivred",
      reçu: "received",
      recu: "received",
      annulée: "cancelled",
      annulee: "cancelled",
    };

    const status = statusAliases[rawStatus] || rawStatus;

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Statut invalide" });
    }

    const check = await db.query(
      "SELECT seller_id, buyer_id, status FROM orders WHERE id = $1",
      [orderId]
    );

    const order = check.rows[0];
    if (!order) {
      return res.status(404).json({ message: "Commande introuvable" });
    }

    const userId = req.user.id;
    const isSeller = order.seller_id === userId;
    const isBuyer = order.buyer_id === userId;

    if (!isSeller && !isBuyer) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const result = await db.query(
      `
      UPDATE orders
      SET status = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING *
      `,
      [status, orderId]
    );

    res.json(addClientAlias(result.rows[0]));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

module.exports = router;
