// src/routes/authRoutes.js
const express = require("express");
const bcrypt = require("bcrypt");
const { z } = require("zod");
const userModel = require("../models/userModel");
const { authRequired } = require("../middleware/auth");
const { validate } = require("../middleware/validation");
const config = require("../config");

const router = express.Router();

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

const optionalTrimmedString = z.preprocess((val) => {
  if (val === undefined || val === null) return val;
  return String(val).trim();
}, z.string().optional().nullable());

const requiredTrimmedString = z.preprocess((val) => {
  if (val === undefined || val === null) return val;
  return String(val).trim();
}, z.string().min(1));

const emailSchema = z.preprocess((val) => {
  if (val === undefined || val === null) return val;
  return String(val).trim().toLowerCase();
}, z.string().email());

const registerSchema = z
  .object({
    first_name: optionalTrimmedString,
    last_name: optionalTrimmedString,
    name: optionalTrimmedString,
    fullName: optionalTrimmedString,
    email: emailSchema,
    password: z.string().min(6),
    confirm_password: optionalTrimmedString,
    confirmPassword: optionalTrimmedString,
    password_confirmation: optionalTrimmedString,
    role: z.preprocess((val) => (val ? String(val).toLowerCase() : val), z.enum(["seller", "client"])),
    phone: requiredTrimmedString,
    address: optionalTrimmedString,
    businessName: optionalTrimmedString,
    shop_name: optionalTrimmedString,
    description: optionalTrimmedString,
    dateOfBirth: z.preprocess((val) => {
      if (val === undefined || val === null || val === "") return undefined;
      const asDate = new Date(val);
      return Number.isNaN(asDate.getTime()) ? val : asDate;
    }, z.date().optional()),
    profileName: optionalTrimmedString,
    profile_name: optionalTrimmedString,
  })
  .superRefine((data, ctx) => {
    const resolvedName = (data.fullName ?? data.name ?? "").trim();
    if (!resolvedName) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["name"],
        message: "Nom complet requis",
      });
    }

    const confirmation =
      data.confirmPassword ?? data.confirm_password ?? data.password_confirmation;
    if (confirmation === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["password_confirmation"],
        message: "Confirmation du mot de passe requise",
      });
    } else if (confirmation !== data.password) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["password_confirmation"],
        message: "Les mots de passe doivent être identiques",
      });
    }

    if (data.role === "seller") {
      const shop = (data.businessName ?? data.shop_name ?? "").trim();
      if (!shop) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["shop_name"],
          message: "Le nom de la boutique est requis",
        });
      }
    }

    if (data.role === "client") {
      const profile = (data.profileName ?? data.profile_name ?? "").trim();
      if (!profile) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["profile_name"],
          message: "Le nom de profil est requis",
        });
      }
      if (!data.dateOfBirth) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["dateOfBirth"],
          message: "La date de naissance est requise",
        });
      }
    }
  });

const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1),
});

const updateMeSchema = z
  .object({
    first_name: optionalTrimmedString,
    last_name: optionalTrimmedString,
    name: optionalTrimmedString,
    address: optionalTrimmedString,
    city_id: z.preprocess((val) => {
      if (val === undefined || val === null || val === "") return val;
      const parsed = Number(val);
      return Number.isNaN(parsed) ? val : parsed;
    }, z.number().int().positive().optional().nullable()),
    email: emailSchema.optional().nullable(),
    phone: optionalTrimmedString,
    current_password: z.string().optional(),
    new_password: z.string().min(6).optional(),
    avatar_url: optionalTrimmedString,
    business_name: optionalTrimmedString,
    description: optionalTrimmedString,
    shipping_price: z.preprocess((val) => {
      if (val === undefined || val === null || val === "") return val;
      const parsed = Number(val);
      return Number.isNaN(parsed) ? val : parsed;
    }, z.number().min(0).optional().nullable()),
    free_shipping_threshold: z.preprocess((val) => {
      if (val === undefined || val === null || val === "") return val;
      const parsed = Number(val);
      return Number.isNaN(parsed) ? val : parsed;
    }, z.number().min(0).optional().nullable()),
    delivery_available: z.boolean().optional(),
    pickup_on_site: z.boolean().optional(),
    payment_in_person: z.boolean().optional(),
    payment_online: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.new_password && !data.current_password) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["current_password"],
        message: "Le mot de passe actuel est requis pour la modification.",
      });
    }
  });


// POST /api/auth/register
// Inscription d'un utilisateur avec hash du mot de passe, réponse compatible Flutter Web
// POST /api/auth/register
router.post("/register", validate(registerSchema), async (req, res) => {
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
// Authentifie l'utilisateur et démarre une session sécurisée
router.post("/login", validate(loginSchema), async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await userModel.getUserByEmail(email, { includePassword: true });

    if (!user) {
      return res.status(401).json({ message: "Identifiants invalides" });
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatches) {
      return res.status(401).json({ message: "Identifiants invalides" });
    }

    const { password_hash: _passwordHash, ...safeUser } = user;
    await new Promise((resolve, reject) => {
      req.session.regenerate((err) => {
        if (err) return reject(err);
        req.session.user = {
          id: safeUser.id,
          email: safeUser.email,
          role: safeUser.role,
          is_blocked: safeUser.is_blocked ?? false,
        };
        req.session.save((saveErr) => {
          if (saveErr) return reject(saveErr);
          return resolve();
        });
      });
    });

    console.info("Auth login success", { userId: safeUser.id, email: safeUser.email });
    return res.json({ user: safeUser });
  } catch (err) {
    console.error("Error during login", err);
    return res.status(500).json({ message: "Erreur serveur" });
  }
});

// POST /api/auth/logout
router.post("/logout", authRequired, (req, res) => {
  const userId = req.session?.user?.id;
  req.session.destroy((err) => {
    if (err) {
      console.error("Error during logout", err);
      return res.status(500).json({ message: "Impossible de se déconnecter" });
    }
    res.clearCookie(config.security.session.name, {
      httpOnly: true,
      sameSite: config.isProduction ? "strict" : "lax",
      secure: config.isProduction,
    });
    console.info("Auth logout", { userId });
    return res.json({ message: "Déconnecté" });
  });
});

// GET /api/auth/me
router.get("/me", authRequired, (req, res) => {
  return userModel
    .getUserById(req.user.id, { role: req.user.role })
    .then((user) => {
      if (!user) {
        return res.status(404).json({ message: "Utilisateur introuvable" });
      }
      return res.json({ user });
    })
    .catch((err) => {
      console.error("Error during auth/me", err);
      return res.status(500).json({ message: "Erreur serveur" });
    });
});

// PUT /api/auth/me
// Permet à l'utilisateur connecté de mettre à jour ses informations de compte
router.put("/me", authRequired, validate(updateMeSchema), async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      name,
      address,
      city_id,
      email,
      phone,
      current_password,
      new_password,
      avatar_url,
      business_name,
      description,
      shipping_price,
      free_shipping_threshold,
      delivery_available,
      pickup_on_site,
      payment_in_person,
      payment_online,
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

    const hasSalesPayload = [
      delivery_available,
      pickup_on_site,
      shipping_price,
      free_shipping_threshold,
      payment_in_person,
      payment_online,
    ].some((value) => value !== undefined);

    let resolvedDeliveryAvailable = user.delivery_available;
    let resolvedPickupOnSite = user.pickup_on_site;
    let resolvedPaymentInPerson = user.payment_in_person;
    let resolvedPaymentOnline = user.payment_online;
    let normalizedShippingPrice = shipping_price;
    let normalizedFreeShippingThreshold = free_shipping_threshold;

    if (req.user.role === "seller" && hasSalesPayload) {
      resolvedDeliveryAvailable =
        delivery_available !== undefined
          ? Boolean(delivery_available)
          : user.delivery_available;
      resolvedPickupOnSite =
        pickup_on_site !== undefined
          ? Boolean(pickup_on_site)
          : user.pickup_on_site;
      resolvedPaymentInPerson =
        payment_in_person !== undefined
          ? Boolean(payment_in_person)
          : user.payment_in_person;
      resolvedPaymentOnline =
        payment_online !== undefined
          ? Boolean(payment_online)
          : user.payment_online;

      const resolvedShippingPrice =
        shipping_price !== undefined ? shipping_price : user.shipping_price;
      const resolvedFreeShippingThreshold =
        free_shipping_threshold !== undefined
          ? free_shipping_threshold
          : user.free_shipping_threshold;

      if (resolvedDeliveryAvailable == null || resolvedPickupOnSite == null) {
        return res.status(400).json({
          message:
            "Veuillez configurer la livraison et le retrait dans les paramètres du compte.",
        });
      }

      if (!resolvedDeliveryAvailable && !resolvedPickupOnSite) {
        return res.status(400).json({
          message: "Sélectionnez une option de livraison ou de retrait.",
        });
      }

      if (resolvedDeliveryAvailable) {
        if (resolvedShippingPrice == null || resolvedFreeShippingThreshold == null) {
          return res.status(400).json({
            message:
              "Renseignez le prix de livraison et le seuil de livraison gratuite.",
          });
        }

        normalizedShippingPrice = Math.max(0, Number(resolvedShippingPrice));
        normalizedFreeShippingThreshold = Math.max(
          0,
          Number(resolvedFreeShippingThreshold)
        );
      } else {
        normalizedShippingPrice = 0;
        normalizedFreeShippingThreshold = null;
      }
    }

    const updatedUser = await userModel.updateUser(req.user.id, req.user.role, {
      first_name,
      last_name,
      name,
      address,
      city_id,
      email,
      phone,
      avatar_url,
      password_hash: newPasswordHash,
      shop_name: business_name,
      description,
      profile_name: name,
      shipping_price: hasSalesPayload ? normalizedShippingPrice : shipping_price,
      free_shipping_threshold: hasSalesPayload
        ? normalizedFreeShippingThreshold
        : free_shipping_threshold,
      delivery_available: hasSalesPayload ? resolvedDeliveryAvailable : delivery_available,
      pickup_on_site: hasSalesPayload ? resolvedPickupOnSite : pickup_on_site,
      payment_in_person: hasSalesPayload ? resolvedPaymentInPerson : payment_in_person,
      payment_online: hasSalesPayload ? resolvedPaymentOnline : payment_online,
    });

    if (req.session?.user) {
      req.session.user = {
        ...req.session.user,
        email: updatedUser.email ?? req.session.user.email,
        role: updatedUser.role ?? req.session.user.role,
      };
    }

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
router.delete("/me", authRequired, async (req, res) => {
  try {
    await userModel.deleteUserById(req.user.id);
    req.session.destroy(() => {});
    res.clearCookie(config.security.session.name, {
      httpOnly: true,
      sameSite: config.isProduction ? "strict" : "lax",
      secure: config.isProduction,
    });
    return res.json({ message: "Compte supprimé" });
  } catch (err) {
    console.error("Erreur lors de la suppression du compte", err);
    return res.status(500).json({ message: "Impossible de supprimer le compte" });
  }
});

module.exports = router;
