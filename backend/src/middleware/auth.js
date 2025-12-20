// src/middleware/auth.js
function authRequired(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.status(401).json({ message: "Authentification requise" });
  }

  const allowedRoles = ["seller", "client", "admin"];
  if (!allowedRoles.includes(req.session.user.role)) {
    return res.status(403).json({ message: "Accès refusé" });
  }

  req.user = req.session.user;
  next();
}

function requireRole(...roles) {
  // Wrap authorization logic so individual routes can easily restrict access
  // to the roles they need without duplicating checks.
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Accès refusé" });
    }
    next();
  };
}

module.exports = { authRequired, requireRole };
