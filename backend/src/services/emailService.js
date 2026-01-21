// src/services/emailService.js
// Simple mailer wrapper for order notifications.
const nodemailer = require("nodemailer");
const config = require("../config");

let transporter = null;
if (config.smtp.host) {
  transporter = nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port || 587,
    secure: config.smtp.secure ?? false,
    auth: config.smtp.user
      ? {
          user: config.smtp.user,
          pass: config.smtp.pass,
        }
      : undefined,
  });
}

async function sendMail({ to, subject, html }) {
  if (!transporter) {
    console.warn("SMTP non configuré, email non envoyé", { to, subject });
    return;
  }

  await transporter.sendMail({
    from: config.smtp.from,
    to,
    subject,
    html,
  });
}

function orderSummaryHtml(order, listingTitle) {
  const items = Array.isArray(order.items) ? order.items : [];
  const quantity = items.reduce((sum, item) => sum + (item.quantity || 0), 0);
  const firstItem = items[0];
  const formatAmount = (value) => Number(value ?? 0).toFixed(2);
  const resolveColorName = (value) => {
    if (!value) return null;
    if (typeof value === "string") return value;
    return value.name ?? null;
  };
  const colorName = resolveColorName(firstItem?.color) || "Non précisé";

  return `
    <h2>Commande #${order.id}</h2>
    <p><strong>Produit :</strong> ${listingTitle}</p>
    <p><strong>Quantité :</strong> ${quantity}</p>
    <p><strong>Couleur :</strong> ${colorName}</p>
    <p><strong>Taille :</strong> ${firstItem?.size || "Non précisé"}</p>
    <p><strong>Mode de réception :</strong> ${order.reception_mode}</p>
    ${order.reception_mode === "livraison" ? `<p><strong>Adresse :</strong> ${order.shipping_address || ""}</p>` : ""}
    ${order.reception_mode === "livraison" ? `<p><strong>Téléphone :</strong> ${order.phone || ""}</p>` : ""}
    <p><strong>Total :</strong> ${formatAmount(order.total_amount)} TND</p>
    <p>Statut : ${order.status}</p>
  `;
}

function resolveListingTitle(items) {
  const safeItems = Array.isArray(items) ? items : [];
  if (safeItems.length === 0) return "Commande";
  const firstItem = safeItems[0];
  const baseTitle =
    firstItem?.listingTitle ||
    firstItem?.listing_title ||
    firstItem?.title ||
    "Commande";
  if (safeItems.length === 1) return baseTitle;
  const suffix = safeItems.length > 2 ? "s" : "";
  return `${baseTitle} (+${safeItems.length - 1} article${suffix})`;
}

async function notifyBuyer(order, listingTitle, buyerEmail) {
  await sendMail({
    to: buyerEmail,
    subject: `Confirmation de commande - ${listingTitle}`,
    html: orderSummaryHtml(order, listingTitle),
  });
}

async function notifySeller(order, listingTitle, sellerEmail) {
  await sendMail({
    to: sellerEmail,
    subject: `Nouvelle commande reçue - ${listingTitle}`,
    html: orderSummaryHtml(order, listingTitle),
  });
}

async function notifyBuyerStatusUpdate(order, listingTitle, buyerEmail) {
  await sendMail({
    to: buyerEmail,
    subject: `Mise à jour de commande - ${listingTitle}`,
    html: orderSummaryHtml(order, listingTitle),
  });
}

async function notifySellerStatusUpdate(order, listingTitle, sellerEmail) {
  await sendMail({
    to: sellerEmail,
    subject: `Statut de commande mis à jour - ${listingTitle}`,
    html: orderSummaryHtml(order, listingTitle),
  });
}

module.exports = {
  notifyBuyer,
  notifySeller,
  notifyBuyerStatusUpdate,
  notifySellerStatusUpdate,
  resolveListingTitle,
};
