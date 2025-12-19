// src/routes/authRoutes.js
const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const userModel = require("../models/userModel");
const config = require("../config");

const router = express.Router();

// Middleware pour vérifier et décoder un token JWT
function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const [scheme, token] = authHeader.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Token manquant ou invalide" });
  }

  try {
    const decoded = jwt.verify(token, config.jwt.secret);
    req.user = decoded;
    next();
  } catch (err) {
    console.error("JWT verification failed", err);
    return res.status(401).json({ message: "Token invalide" });
  }
}

function resolveUniqueConstraintMessage(err) {
  if (err.constraint === "users_email_key") {
    return "Email déjà utilisé";
  }
  if (err.constraint === "clients_profile_name_unique_idx") {
    return "Nom de profil déjà utilisé";
  }
  if (err.constraint === "sellers_shop_name_unique_idx") {
    return "Nom de boutique déjà utilisé";
  }
  return "Conflit avec des données existantes";
}

// POST /api/auth/register
// Inscription d'un utilisateur avec hash du mot de passe, réponse compatible Flutter Web
// POST /api/auth/register
router.post("/register", async (req, res) => {
  const {
    first_name,
    last_name,
    name,
    fullName,
    email,
    password,
    confirm_password,
    confirmPassword,
    password_confirmation,
    role,
    phone,
    address,
    businessName,
    shop_name,
    description,
    dateOfBirth,
    profileName,
    profile_name,
  } = req.body || {};

  const resolvedName = (fullName ?? name ?? "").trim();
  const resolvedProfileName = (profileName ?? profile_name ?? "").trim();
  const resolvedShopName = (businessName ?? shop_name ?? "").trim();
  const normalizedEmail = email ? String(email).trim().toLowerCase() : "";
  const normalizedPhone = phone ? String(phone).trim() : "";
  const passwordConfirmation = confirmPassword ?? confirm_password ?? password_confirmation;

  // ✅ Vérifications obligatoires communes
  if (!resolvedName || !normalizedEmail || !password || !role || !normalizedPhone) {
    return res.status(400).json({
      message: "Nom complet, email, téléphone, mot de passe et rôle sont requis",
    });
  }

  if (passwordConfirmation === undefined || password !== passwordConfirmation) {
    return res.status(400).json({ message: "Les mots de passe doivent être identiques" });
  }

  // ✅ Règles spécifiques au rôle
  if (role === "seller" && !resolvedShopName) {
    return res.status(400).json({ message: "Le nom de la boutique est requis" });
  }

  if (role === "client" && !resolvedProfileName) {
    return res.status(400).json({ message: "Le nom de profil est requis" });
  }

  if (role === "client" && !dateOfBirth) {
    return res.status(400).json({ message: "La date de naissance est requise" });
  }

  // ✅ Sécurité sur les rôles autorisés
  const allowedRoles = ["seller", "client"];
  if (!allowedRoles.includes(role)) {
    return res.status(400).json({ message: "Rôle invalide" });
  }

  try {
    const existingUser = await userModel.getUserByEmail(normalizedEmail);

    if (existingUser) {
      return res.status(409).json({ message: "Email déjà utilisé" });
    }

    if (role === "client") {
      const existingProfile = await userModel.getClientByProfileName(resolvedProfileName);
      if (existingProfile) {
        return res.status(409).json({ message: "Nom de profil déjà utilisé" });
      }
    }

    if (role === "seller") {
      const existingShop = await userModel.getSellerByShopName(resolvedShopName);
      if (existingShop) {
        return res.status(409).json({ message: "Nom de boutique déjà utilisé" });
      }
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // ✅ INSERT COMPLET AVEC ROLE
    const user = await userModel.createUser({
      name: resolvedName,
      firstName: first_name,
      lastName: last_name,
      email: normalizedEmail,
      passwordHash,
      role,
      phone: normalizedPhone,
      address,
      storeName: role === "seller" ? resolvedShopName : null,
      description: null,
      profileName: role === "client" ? resolvedProfileName : null,
    });

    return res.status(201).json(user);
  } catch (err) {
    console.error("Error during registration", err);
    if (err.code === "23505") {
      return res.status(409).json({ message: resolveUniqueConstraintMessage(err) });
    }
    return res.status(500).json({ message: "Erreur serveur" });
  }
});


// POST /api/auth/login
// Authentifie l'utilisateur et génère un token JWT valable 1h
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email et mot de passe requis" });
  }

  try {
    const user = await userModel.getUserByEmail(email, { includePassword: true });

    if (!user) {
      return res.status(401).json({ message: "Identifiants invalides" });
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatches) {
      return res.status(401).json({ message: "Identifiants invalides" });
    }

    const tokenPayload = { id: user.id, email: user.email, role: user.role };
    const token = jwt.sign(tokenPayload, config.jwt.secret, { expiresIn: config.jwt.expiresIn });

    const { password_hash: _passwordHash, ...safeUser } = user;
    return res.json({ user: safeUser, token });
  } catch (err) {
    console.error("Error during login", err);
    return res.status(500).json({ message: "Erreur serveur" });
  }
});

// PUT /api/auth/me
// Permet à l'utilisateur connecté de mettre à jour ses informations de compte
router.put("/me", verifyToken, async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      name,
      address,
      email,
      phone,
      current_password,
      new_password,
      avatar_url,
      business_name,
      description,
    } = req.body;

    const user = await userModel.getUserById(req.user.id, {
      includePassword: true,
      role: req.user.role,
    });
    if (!user) {
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }

    let newPasswordHash;

    if (new_password) {
      if (!current_password) {
        return res
          .status(400)
          .json({ message: "Le mot de passe actuel est requis pour la modification." });
      }

      const passwordMatches = await bcrypt.compare(current_password, user.password_hash);
      if (!passwordMatches) {
        return res.status(400).json({ message: "Mot de passe actuel incorrect" });
      }

      newPasswordHash = await bcrypt.hash(new_password, 10);
    }

    const updatedUser = await userModel.updateUser(req.user.id, req.user.role, {
      first_name,
      last_name,
      name,
      address,
      email,
      phone,
      avatar_url,
      password_hash: newPasswordHash,
      shop_name: business_name,
      description,
      profile_name: name,
    });

    return res.json({ user: updatedUser });
  } catch (err) {
    console.error(err);
    if (err.code === "23505") {
      return res.status(409).json({ message: resolveUniqueConstraintMessage(err) });
    }
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// GET /api/auth/user/:id
// Legacy entry point kept for backward compatibility: explicit role routes replace
// this ambiguous lookup to avoid client/seller ID collisions.
router.get("/user/:id", (req, res) => {
  res.status(410).json({
    message:
      "Cette route est dépréciée. Utilisez /api/clients/:id ou /api/sellers/:id pour des profils publics sans collision d'identifiant.",
    replacements: {
      client: "/api/clients/:id",
      seller: "/api/sellers/:id",
    },
  });
});

// DELETE /api/auth/me
// Permet à l'utilisateur connecté de supprimer définitivement son compte
router.delete("/me", verifyToken, async (req, res) => {
  try {
    await userModel.deleteUserById(req.user.id);
    return res.json({ message: "Compte supprimé" });
  } catch (err) {
    console.error("Erreur lors de la suppression du compte", err);
    return res.status(500).json({ message: "Impossible de supprimer le compte" });
  }
});

router.verifyToken = verifyToken;
module.exports = router;
