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
  const isOfferOrder = order.order_type === "OFFER_ORDER";
  const defaultTotal = order.default_total_amount ?? order.total_amount;
  const finalTotal = order.total_amount;
  const proposedTotal = order.proposed_total_amount ?? null;
  const formatAmount = (value) => Number(value ?? 0).toFixed(2);
  const resolveColorName = (value) => {
    if (!value) return null;
    if (typeof value === "string") return value;
    return value.name ?? null;
  };
  const colorName =
    resolveColorName(order.variant_color) ||
    resolveColorName(order.color) ||
    "Non précisé";

  return `
    <h2>Commande #${order.id}</h2>
    <p><strong>Produit :</strong> ${listingTitle}</p>
    <p><strong>Type :</strong> ${isOfferOrder ? "Commande avec offre" : "Commande classique"}</p>
    <p><strong>Quantité :</strong> ${order.quantity}</p>
    <p><strong>Couleur :</strong> ${colorName}</p>
    <p><strong>Taille :</strong> ${order.variant_size || order.size || "Non précisé"}</p>
    <p><strong>Mode de réception :</strong> ${order.reception_mode}</p>
    ${order.reception_mode === "livraison" ? `<p><strong>Adresse :</strong> ${order.shipping_address || ""}</p>` : ""}
    ${order.reception_mode === "livraison" ? `<p><strong>Téléphone :</strong> ${order.phone || ""}</p>` : ""}
    <p><strong>Total par défaut :</strong> ${formatAmount(defaultTotal)} TND</p>
    ${
      isOfferOrder
        ? `<p><strong>Total proposé :</strong> ${formatAmount(
            proposedTotal ?? finalTotal
          )} TND</p><p><strong>Total final :</strong> ${formatAmount(finalTotal)} TND</p>`
        : `<p><strong>Total :</strong> ${formatAmount(finalTotal)} TND</p>`
    }
    <p>Statut : ${order.status}</p>
  `;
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

module.exports = {
  notifyBuyer,
  notifySeller,
};
