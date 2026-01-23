// src/middleware/auth.js
const userModel = require("../models/userModel");

const normalizeRole = (role) => String(role || "").toLowerCase();

function authRequired(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.status(401).json({ message: "Authentification requise" });
  }

  const allowedRoles = ["seller", "client", "admin", "support", "superadmin", "finance", "readonly"];
  const normalizedRole = normalizeRole(req.session.user.role);
  if (!allowedRoles.includes(normalizedRole)) {
    return res.status(403).json({ message: "Accès refusé" });
  }

  req.user = { ...req.session.user, role: normalizedRole };
  req.session.user.role = normalizedRole;
  next();
}

function requireRole(...roles) {
  // Wrap authorization logic so individual routes can easily restrict access
  // to the roles they need without duplicating checks.
  return (req, res, next) => {
    const normalizedRole = normalizeRole(req.user?.role);
    if (!req.user || !roles.includes(normalizedRole)) {
      return res.status(403).json({ message: "Accès refusé" });
    }
    req.user.role = normalizedRole;
    next();
  };
}

function requireNotBlocked(...roles) {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentification requise" });
    }

    if (roles.length && !roles.includes(req.user.role)) {
      return next();
    }

    try {
      const user = await userModel.getUserById(req.user.id);
      if (user?.is_blocked) {
        return res.status(403).json({ message: "Compte bloqué" });
      }
      req.user.is_blocked = user?.is_blocked ?? false;
      return next();
    } catch (err) {
      console.error("Blocked check failed", err);
      return res.status(500).json({ message: "Erreur serveur" });
    }
  };
}

module.exports = { authRequired, requireRole, requireNotBlocked };
