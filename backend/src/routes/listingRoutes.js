// src/routes/listingRoutes.js
const express = require("express");
const { z } = require("zod");
const db = require("../db");
const { authRequired, requireRole, requireNotBlocked } = require("../middleware/auth");
const { validate } = require("../middleware/validation");
const { getCategoryWithChildren } = require("../services/categoryService");
const { normalizeColorIds, getColorsByIds } = require("../services/colorService");
const { generateListingReference } = require("../services/listingReferenceService");
const { mergeListingsWithMeta, invalidateListingMeta } = require("../services/listingCacheService");
const {
  parsePaginationParams,
  parseFieldsParam,
  applyFieldSelection,
} = require("../utils/pagination");

const router = express.Router();

/* -------------------- HELPERS -------------------- */

const allowedGenders = ["homme", "femme", "enfant", "unisexe"];

const normalizeGender = (gender) => {
  if (!gender) return null;
  const g = String(gender).toLowerCase();
  return allowedGenders.includes(g) ? g : null;
};

const genderByRootSlug = {
  hommes: "homme",
  femmes: "femme",
  enfants: "enfant",
};

async function getSellerForUser(userId, executor = db) {
  const { rows } = await executor.query(
    `SELECT shop_name,
            created_at,
            delivery_available,
            pickup_on_site,
            shipping_price,
            free_shipping_threshold
     FROM sellers
     WHERE user_id = $1`,
    [userId]
  );
  return rows[0] || {}; // ⚠️ optionnel
}

async function deriveGenderFromCategory(categoryId, executor = db) {
  if (!categoryId) return null;

  const result = await executor.query(
    `
    WITH RECURSIVE tree AS (
      SELECT id, slug, parent_id FROM categories WHERE id = $1
      UNION ALL
      SELECT c.id, c.slug, c.parent_id
      FROM categories c
      JOIN tree t ON c.id = t.parent_id
    )
    SELECT slug FROM tree WHERE parent_id IS NULL LIMIT 1
    `,
    [categoryId]
  );

  const rootSlug = result.rows[0]?.slug?.toLowerCase();
  return genderByRootSlug[rootSlug] || null;
}

const normalizeStringArray = (value) => {
  if (value === undefined || value === null) return [];
  if (Array.isArray(value)) {
    return value.map(v => String(v).trim()).filter(Boolean);
  }
  if (typeof value === "string") {
    return value.split(",").map(v => v.trim()).filter(Boolean);
  }
  return [];
};

const normalizeNumberArray = (value) => {
  if (value === undefined || value === null) return [];
  const raw = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",")
      : [];
  return raw
    .map((entry) => Number(String(entry).trim()))
    .filter((entry) => Number.isInteger(entry) && entry > 0);
};

const resolveCityData = async ({ cityId, city }, executor = db) => {
  if (cityId === null || city === null) return { cityId: null, cityName: null };

  if (cityId !== undefined) {
    const parsedId = Number(cityId);
    if (!Number.isFinite(parsedId) || parsedId <= 0) {
      const err = new Error("Ville invalide.");
      err.statusCode = 400;
      throw err;
    }

    const result = await executor.query(
      "SELECT id, name FROM cities WHERE id = $1",
      [parsedId]
    );
    const cityRow = result.rows[0];
    if (!cityRow?.name) {
      const err = new Error("Ville introuvable.");
      err.statusCode = 400;
      throw err;
    }
    return { cityId: cityRow.id, cityName: cityRow.name };
  }

  if (city !== undefined) {
    const normalizedCity = String(city).trim();
    if (!normalizedCity) return { cityId: null, cityName: null };
    const result = await executor.query(
      "SELECT id, name FROM cities WHERE LOWER(name) = LOWER($1) ORDER BY parent_id NULLS LAST LIMIT 1",
      [normalizedCity]
    );
    const cityRow = result.rows[0];
    if (!cityRow?.name) {
      const err = new Error("Ville introuvable.");
      err.statusCode = 400;
      throw err;
    }
    return { cityId: cityRow.id, cityName: cityRow.name };
  }

  return { cityId: null, cityName: null };
};

const resolveUserCityData = async (userId, executor = db) => {
  const result = await executor.query(
    `
    SELECT u.city_id, ct.name AS city
    FROM users u
    LEFT JOIN cities ct ON ct.id = u.city_id
    WHERE u.id = $1
    `,
    [userId]
  );

  return {
    cityId: result.rows[0]?.city_id ?? null,
    cityName: result.rows[0]?.city ?? null,
  };
};

const resolveCityFilterNames = async ({ cityId, city }, executor = db) => {
  if (cityId === null || city === null) return [];

  if (cityId !== undefined) {
    const parsedId = Number(cityId);
    if (!Number.isFinite(parsedId) || parsedId <= 0) {
      const err = new Error("Ville invalide.");
      err.statusCode = 400;
      throw err;
    }

    const result = await executor.query(
      "SELECT id, name, parent_id FROM cities WHERE id = $1",
      [parsedId]
    );
    const cityRow = result.rows[0];
    if (!cityRow) {
      const err = new Error("Ville introuvable.");
      err.statusCode = 400;
      throw err;
    }

    if (cityRow.parent_id) {
      return [cityRow.name];
    }

    const children = await executor.query(
      "SELECT name FROM cities WHERE parent_id = $1 ORDER BY name ASC",
      [cityRow.id]
    );

    return [cityRow.name, ...children.rows.map((row) => row.name)];
  }

  if (city !== undefined) {
    const normalizedCity = String(city).trim();
    if (!normalizedCity) return [];

    const result = await executor.query(
      "SELECT id, name, parent_id FROM cities WHERE LOWER(name) = LOWER($1) ORDER BY parent_id NULLS LAST LIMIT 1",
      [normalizedCity]
    );
    const cityRow = result.rows[0];
    if (!cityRow) {
      const err = new Error("Ville introuvable.");
      err.statusCode = 400;
      throw err;
    }

    if (cityRow.parent_id) {
      return [cityRow.name];
    }

    const children = await executor.query(
      "SELECT name FROM cities WHERE parent_id = $1 ORDER BY name ASC",
      [cityRow.id]
    );

    return [cityRow.name, ...children.rows.map((row) => row.name)];
  }

  return [];
};

const generateSku = (listingId, size, color) => {
  const normalizePart = (value) => {
    if (value === null || value === undefined || value === "") return "UNIQUE";
    return String(value)
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "UNIQUE";
  };

  return `L${listingId}-${normalizePart(size)}-${normalizePart(color)}`;
};

const buildVariantKey = (size, color) => `${size ?? ""}::${color ?? ""}`;

const resolveListingColors = async (colors) => {
  if (!Array.isArray(colors) || colors.length === 0) return [];
  if (typeof colors[0] === "object") return colors;
  return getColorsByIds(colors);
};

const stringArrayInput = z
  .union([z.array(z.string().trim().min(1)), z.string().trim().min(1)])
  .optional();

const colorArrayInput = z
  .preprocess((val) => {
    if (val === undefined || val === null || val === "") return [];
    if (Array.isArray(val)) {
      return val.map((entry) => Number(String(entry).trim()));
    }
    if (typeof val === "string") {
      return val
        .split(",")
        .map((entry) => Number(String(entry).trim()));
    }
    return val;
  }, z.array(z.number().int().positive()))
  .optional();

const categoryIdSchema = z.preprocess((val) => {
  if (val === "" || val === null || val === undefined) return null;
  const num = Number(val);
  return Number.isNaN(num) ? val : num;
}, z.number().int().positive().nullable());

const priceSchema = z.preprocess((val) => {
  if (val === undefined || val === null) return val;
  return Number(val);
}, z.number().min(0));

const booleanInputSchema = z.preprocess((val) => {
  if (val === undefined) return val;
  if (typeof val === "string") {
    return ["true", "1", "on", "yes"].includes(val.toLowerCase());
  }
  return Boolean(val);
}, z.boolean());

const listingImageSchema = z.object({
  url: z.string().trim().min(1),
  variant_id: z.preprocess((val) => {
    if (val === undefined || val === null || val === "") return val;
    return Number(val);
  }, z.number().int()),
  sort_order: z.preprocess((val) => {
    if (val === undefined || val === null || val === "") return undefined;
    return Number(val);
  }, z.number().int().min(0).optional()),
});

const listingBaseSchema = z.object({
  title: z.string().trim().min(1).max(255),
  description: z.string().trim().min(1),
  price: priceSchema,
  sizes: stringArrayInput,
  colors: colorArrayInput,
  condition: z.string().trim().min(1),
  category_id: categoryIdSchema,
  city_id: z.preprocess((val) => {
    if (val === "" || val === null || val === undefined) return null;
    const num = Number(val);
    return Number.isNaN(num) ? val : num;
  }, z.number().int().positive().nullable().optional()),
  city: z.preprocess((val) => {
    if (val === undefined) return val;
    if (val === null) return null;
    return String(val).trim();
  }, z.string().trim().optional().nullable()),
  accept_offers: booleanInputSchema.default(true),
  images: z.array(listingImageSchema).optional(),
});

const listingCreateSchema = listingBaseSchema;

const listingUpdateSchema = listingBaseSchema.partial().extend({
  accept_offers: booleanInputSchema.optional(),
  status: z.preprocess((val) => {
    if (val === undefined || val === null) return val;
    return String(val).toLowerCase();
  }, z.enum(["active", "paused", "deleted", "sold"]).optional()),
});

/* -------------------- GET /api/listings -------------------- */

router.get("/", async (req, res) => {
  try {
    const {
      q,
      category_id,
      city,
      city_id,
      min_price,
      max_price,
      gender,
      sizes,
      colors,
      delivery_available,
      condition,
      sort,
    } = req.query;
    const { page, limit, offset } = parsePaginationParams(req.query);
  const allowedFields = [
    "id",
    "seller_id",
    "title",
    "description",
    "price",
    "sizes",
    "colors",
    "gender",
    "condition",
    "category_id",
    "city",
    "delivery_available",
    "pickup_on_site",
    "accept_offers",
    "reference_code",
    "status",
    "created_at",
    "updated_at",
    "seller_name",
      "category_name",
      "images",
    ];
    const fields = parseFieldsParam(req.query.fields, allowedFields);

    const conditions = ["l.status = 'active'"];
    const params = [];
    let idx = 1;

    if (q) {
      conditions.push(`l.search_vector @@ plainto_tsquery('simple', $${idx})`);
      params.push(q);
      idx++;
    }

    if (category_id) {
      const ids = await getCategoryWithChildren(Number(category_id));
      if (!ids.length) {
        return res.json({ data: [], total: 0, page, pageSize: limit });
      }
      conditions.push(`l.category_id = ANY($${idx})`);
      params.push(ids);
      idx++;
    }

    if (city_id !== undefined || city !== undefined) {
      const resolvedCities = await resolveCityFilterNames({
        cityId: city_id !== undefined ? city_id : undefined,
        city,
      });
      if (resolvedCities.length) {
        conditions.push(`LOWER(l.city) = ANY($${idx})`);
        params.push(resolvedCities.map((entry) => entry.toLowerCase()));
        idx++;
      }
    }

    if (min_price) {
      conditions.push(`l.price >= $${idx}`);
      params.push(min_price);
      idx++;
    }

    if (max_price) {
      conditions.push(`l.price <= $${idx}`);
      params.push(max_price);
      idx++;
    }

    const normalizedGender = normalizeGender(gender);
    if (normalizedGender) {
      conditions.push(`LOWER(l.gender) = $${idx}`);
      params.push(normalizedGender);
      idx++;
    }

    const parsedSizes = normalizeStringArray(sizes);
    if (parsedSizes.length) {
      conditions.push(`l.sizes && $${idx}::text[]`);
      params.push(parsedSizes);
      idx++;
    }

    const parsedColors = await normalizeColorIds(normalizeNumberArray(colors));
    if (parsedColors.length) {
      conditions.push(`l.colors && $${idx}::int[]`);
      params.push(parsedColors);
      idx++;
    }

    if (delivery_available !== undefined) {
      const parsedDeliveryAvailable = booleanInputSchema.parse(delivery_available);
      conditions.push(`l.delivery_available = $${idx}`);
      params.push(parsedDeliveryAvailable);
      idx++;
    }

    if (condition) {
      conditions.push(`LOWER(l.condition) = $${idx}`);
      params.push(condition.toLowerCase());
      idx++;
    }

    const limitParamIdx = idx;
    params.push(limit, offset);

    const orderBy =
      sort === "price_asc"
        ? "l.price ASC, l.created_at DESC"
        : sort === "price_desc"
          ? "l.price DESC, l.created_at DESC"
          : "l.created_at DESC";

    const countRes = await db.query(
      `SELECT COUNT(*)::INT AS count FROM listings l WHERE ${conditions.join(" AND ")}`,
      params.slice(0, params.length - 2)
    );

    const sql = `
      SELECT
        l.*
      FROM listings l
      WHERE ${conditions.join(" AND ")}
      ORDER BY ${orderBy}
      LIMIT $${limitParamIdx} OFFSET $${limitParamIdx + 1}
    `;

    const result = await db.query(sql, params);
    const total = Number(countRes.rows[0]?.count) || 0;
    const enrichedRows = await mergeListingsWithMeta(result.rows);
    const listingsWithColors = await Promise.all(
      enrichedRows.map(async (listing) => ({
        ...listing,
        colors: await resolveListingColors(listing.colors),
      }))
    );

    res.json({
      data: applyFieldSelection(listingsWithColors, fields),
      total,
      page,
      pageSize: limit,
    });
  } catch (err) {
    console.error(err);
    const statusCode = err.statusCode || err.status || 500;
    res.status(statusCode).json({ message: err.message || "Erreur serveur" });
  }
});

/* -------------------- GET /api/listings/:id -------------------- */

router.get("/:id", async (req, res) => {
  try {
    // 1️⃣ Récupération de l’annonce
    const listingRes = await db.query(
      `
      SELECT
        l.*,
        u.phone AS seller_phone,
        s.shipping_price,
        s.free_shipping_threshold,
        s.payment_in_person,
        s.payment_online
      FROM listings l
      JOIN users u ON u.id = l.seller_id
      LEFT JOIN sellers s ON s.user_id = l.seller_id
      WHERE l.id = $1
      `,
      [req.params.id]
    );

    const listing = listingRes.rows[0];
    if (!listing) {
      return res.status(404).json({ message: "Annonce introuvable" });
    }

    // 2️⃣ Vérification propriétaire
    const isOwner = req.session?.user?.id === listing.seller_id;
    if (listing.status === "deleted" && !isOwner) {
      return res.status(404).json({ message: "Annonce supprimée" });
    }

    // 3️⃣ Chargement des variants ✅ (LA PIÈCE MANQUANTE)
    const variantsRes = await db.query(
      `
      SELECT
        lv.id,
        lv.sku,
        lv.size,
        lv.color_id,
        c.name AS color_name,
        c.hex_code AS color_hex_code,
        lv.price
      FROM listing_variants lv
      LEFT JOIN colors c ON c.id = lv.color_id
      WHERE lv.listing_id = $1
      ORDER BY lv.size NULLS LAST, c.name NULLS LAST
      `,
      [listing.id]
    );

    // 4️⃣ Chargement des images par variante
    const imagesRes = await db.query(
      `
      SELECT variant_id, url
      FROM listing_images
      WHERE listing_id = $1
      ORDER BY sort_order ASC, id ASC
      `,
      [listing.id]
    );

    const imagesByVariant = new Map();
    imagesRes.rows.forEach((row) => {
      const list = imagesByVariant.get(row.variant_id) ?? [];
      list.push(row.url);
      imagesByVariant.set(row.variant_id, list);
    });

    const variantsWithImages = variantsRes.rows.map((variant) => ({
      id: variant.id,
      sku: variant.sku,
      size: variant.size,
      price: variant.price,
      color: variant.color_id
        ? {
            id: variant.color_id,
            name: variant.color_name,
            hex_code: variant.color_hex_code,
          }
        : null,
      images: imagesByVariant.get(variant.id) ?? [],
    }));

    // 5️⃣ Enrichissement (images, seller, etc.)
    const [enrichedListing] = await mergeListingsWithMeta([listing]);
    const listingWithColors = {
      ...enrichedListing,
      colors: await resolveListingColors(enrichedListing.colors),
    };

    // 6️⃣ Réponse finale
    res.json({
      ...listingWithColors,
      shipping_price:
        listing.shipping_price ?? listingWithColors.shipping_price ?? null,
      free_shipping_threshold:
        listing.free_shipping_threshold ??
        listingWithColors.free_shipping_threshold ??
        null,
      payment_in_person:
        listing.payment_in_person ?? listingWithColors.payment_in_person ?? null,
      payment_online:
        listing.payment_online ?? listingWithColors.payment_online ?? null,
      seller_phone: listing.seller_phone,
      variants: variantsWithImages, // ✅ AJOUT CRUCIAL
    });
  } catch (err) {
    console.error("GET /api/listings/:id failed", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

/* -------------------- POST /api/listings -------------------- */

router.post(
  "/",
  authRequired,
  requireRole("seller"),
  requireNotBlocked("seller"),
  validate(listingCreateSchema),
  async (req, res) => {
    try {
      const {
        title,
        description,
        price,
        sizes,
        colors,
        condition,
        category_id,
        city_id,
        city,
        accept_offers,
        images,
      } = req.body;

      const result = await db.withTransaction(async (client) => {
        const seller = await getSellerForUser(req.user.id, client);
        const parsedSizes = normalizeStringArray(sizes);
        const parsedColors = await normalizeColorIds(normalizeNumberArray(colors));
        const resolvedColors = await getColorsByIds(parsedColors);
        const colorById = new Map(resolvedColors.map((color) => [color.id, color]));
        const gender = await deriveGenderFromCategory(category_id, client);
        const resolvedCityData =
          city_id !== undefined || city !== undefined
            ? city_id === null || city === null
              ? await resolveUserCityData(req.user.id, client)
              : await resolveCityData({ cityId: city_id, city }, client)
            : await resolveUserCityData(req.user.id, client);

        const countRes = await client.query(
          "SELECT COUNT(*) FROM listings WHERE seller_id = $1",
          [req.user.id]
        );

        const referenceCode = generateListingReference(
          seller.shop_name || "",
          req.user.id,
          seller.created_at || new Date(),
          Number(countRes.rows[0].count)
        );

        if (seller.delivery_available == null || seller.pickup_on_site == null) {
          const error = new Error(
            "Configurez la livraison et le retrait dans les paramètres du compte avant de publier."
          );
          error.status = 400;
          throw error;
        }

        if (!seller.delivery_available && !seller.pickup_on_site) {
          const error = new Error(
            "Sélectionnez une option de livraison ou de retrait dans vos paramètres."
          );
          error.status = 400;
          throw error;
        }

        if (
          seller.delivery_available &&
          (seller.shipping_price == null || seller.free_shipping_threshold == null)
        ) {
          const error = new Error(
            "Renseignez le prix de livraison et le seuil de livraison gratuite."
          );
          error.status = 400;
          throw error;
        }

        const listingRes = await client.query(
          `
          INSERT INTO listings
          (seller_id, title, description, price, sizes, colors, gender, condition,
           category_id, city, city_id, delivery_available, pickup_on_site, accept_offers, reference_code)
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
          RETURNING *
          `,
          [
            req.user.id,
            title,
            description,
            price,
            parsedSizes,
            parsedColors,
            gender,
            condition,
            category_id || null,
            resolvedCityData.cityName,
            resolvedCityData.cityId,
            Boolean(seller.delivery_available),
            Boolean(seller.pickup_on_site),
            accept_offers ?? true,
            referenceCode,
          ]
        );

        const listing = listingRes.rows[0];

        // Build variants from size/color combinations (fallback to single null when missing)
        const variantSizes = parsedSizes.length ? parsedSizes : [null];
        const variantColors = parsedColors.length ? parsedColors : [null];
        const variantMap = new Map();

        for (const size of variantSizes) {
          for (const color of variantColors) {
            const key = buildVariantKey(size, color);
            if (variantMap.has(key)) continue;
            const colorName = color ? colorById.get(color)?.name ?? null : null;
            variantMap.set(key, {
              listing_id: listing.id,
              sku: generateSku(listing.id, size, colorName ?? color),
              size,
              color: colorName,
              color_id: color,
              price: listing.price,
            });
          }
        }

        const variants = Array.from(variantMap.values());
        let insertedVariants = [];
        if (variants.length > 0) {
          const variantValues = variants.map((_, idx) => {
            const offset = idx * 6;
            return `($${offset + 1},$${offset + 2},$${offset + 3},$${offset + 4},$${offset + 5},$${offset + 6})`;
          });
          const variantParams = variants.flatMap((variant) => [
            variant.listing_id,
            variant.sku,
            variant.size,
            variant.color,
            variant.color_id,
            variant.price,
          ]);

          const insertedRes = await client.query(
            `
            INSERT INTO listing_variants (listing_id, sku, size, color, color_id, price)
            VALUES ${variantValues.join(",")}
            RETURNING id, size, color_id
            `,
            variantParams
          );
          insertedVariants = insertedRes.rows;
        }

        if (Array.isArray(images) && images.length > 0) {
          const variantIdSet = new Set(insertedVariants.map((variant) => variant.id));
          const variantIdByKey = new Map(
            insertedVariants.map((variant) => [
              buildVariantKey(variant.size, variant.color_id),
              variant.id,
            ])
          );
          const tempVariantIdMap = new Map();
          variants.forEach((variant, index) => {
            const tempId = -(index + 1);
            const actualId = variantIdByKey.get(
              buildVariantKey(variant.size, variant.color_id)
            );
            if (actualId) {
              tempVariantIdMap.set(tempId, actualId);
            }
          });

          const values = images.map(
            (_, i) => `($1,$${i * 3 + 2},$${i * 3 + 3},$${i * 3 + 4})`
          );
          const params = [
            listing.id,
            ...images.flatMap((image, i) => {
              const candidateId = Number(image.variant_id);
              const resolvedVariantId = variantIdSet.has(candidateId)
                ? candidateId
                : tempVariantIdMap.get(candidateId);
              if (!resolvedVariantId) {
                throw new Error("Variante d'image invalide.");
              }
              return [resolvedVariantId, image.url, image.sort_order ?? i];
            }),
          ];

          await client.query(
            `
            INSERT INTO listing_images (listing_id, variant_id, url, sort_order)
            VALUES ${values.join(",")}
            `,
            params
          );
        }

        return listing;
      });

      invalidateListingMeta(result.id);
      res.status(201).json(result);
    } catch (err) {
      console.error(err);
      const statusCode = err.statusCode || err.status || 500;
      res.status(statusCode).json({ message: err.message || "Erreur serveur" });
    }
  }
);


/* -------------------- PUT / DELETE -------------------- */

router.put(
  "/:id",
  authRequired,
  requireRole("seller"),
  validate(listingUpdateSchema),
  async (req, res) => {
    const listingId = Number(req.params.id);

    if (!Number.isInteger(listingId) || listingId <= 0) {
      return res.status(400).json({ message: "ID d'annonce invalide" });
    }
	
    let transactionStarted = false;

    try {
      const existingRes = await db.query(
        "SELECT * FROM listings WHERE id = $1",
        [listingId]
      );

      const existing = existingRes.rows[0];
      if (!existing) return res.status(404).json({ message: "Annonce introuvable" });
      if (existing.seller_id !== req.user.id) {
        return res.status(403).json({ message: "Accès refusé" });
      }

      const {
        title,
        description,
        price,
        sizes,
        colors,
        condition,
        category_id,
        city_id,
        city,
        accept_offers,
        status,
        images,
      } = req.body;

      const parsedPrice = price ?? Number(existing.price);
      const parsedCategoryId =
        category_id !== undefined ? category_id : existing.category_id;

      const parsedSizes = normalizeStringArray(sizes ?? existing.sizes);
      const parsedColors = await normalizeColorIds(
        normalizeNumberArray(colors ?? existing.colors)
      );
      const resolvedColors = await getColorsByIds(parsedColors);
      const colorById = new Map(resolvedColors.map((color) => [color.id, color]));

      const seller = await getSellerForUser(req.user.id);

      if (seller.delivery_available == null || seller.pickup_on_site == null) {
        return res.status(400).json({
          message:
            "Configurez la livraison et le retrait dans les paramètres du compte avant de publier.",
        });
      }

      if (!seller.delivery_available && !seller.pickup_on_site) {
        return res.status(400).json({
          message: "Sélectionnez une option de livraison ou de retrait.",
        });
      }

      if (
        seller.delivery_available &&
        (seller.shipping_price == null || seller.free_shipping_threshold == null)
      ) {
        return res.status(400).json({
          message: "Renseignez le prix de livraison et le seuil de livraison gratuite.",
        });
      }

      const acceptOffers =
        accept_offers !== undefined ? Boolean(accept_offers) : existing.accept_offers;

      const normalizedStatus = status ?? existing.status;

      let resolvedCity = existing.city;
      let resolvedCityId = existing.city_id ?? null;
      if (city_id !== undefined || city !== undefined) {
        if (city_id === null || city === null) {
          const userCityData = await resolveUserCityData(req.user.id);
          resolvedCity = userCityData.cityName;
          resolvedCityId = userCityData.cityId;
        } else {
          const cityData = await resolveCityData({ cityId: city_id, city });
          resolvedCity = cityData.cityName;
          resolvedCityId = cityData.cityId;
        }
      }

      const gender = parsedCategoryId
        ? await deriveGenderFromCategory(parsedCategoryId)
        : existing.gender;

      await db.query("BEGIN");
      transactionStarted = true;

      const result = await db.query(
        `UPDATE listings
         SET title = $1,
             description = $2,
             price = $3,
             sizes = $4,
             colors = $5,
             condition = $6,
             category_id = $7,
             city = $8,
             city_id = $9,
             delivery_available = $10,
             pickup_on_site = $11,
             accept_offers = $12,
             gender = $13,
             status = $14,
             updated_at = NOW()
         WHERE id = $15
         RETURNING *`,
        [
          title ?? existing.title,
          description ?? existing.description,
          parsedPrice,
          parsedSizes,
          parsedColors,
          condition ?? existing.condition,
          parsedCategoryId,
          resolvedCity,
          resolvedCityId,
          Boolean(seller.delivery_available),
          Boolean(seller.pickup_on_site),
          acceptOffers,
          gender,
          normalizedStatus,
          listingId,
        ]
      );

      // Sync listing variants when sizes/colors or price change
      const variantSizes = parsedSizes.length ? parsedSizes : [null];
      const variantColors = parsedColors.length ? parsedColors : [null];
      const desiredVariants = new Map();

      for (const size of variantSizes) {
        for (const color of variantColors) {
          const key = buildVariantKey(size, color);
          if (desiredVariants.has(key)) continue;
          const colorName = color ? colorById.get(color)?.name ?? null : null;
          desiredVariants.set(key, {
            listing_id: Number(listingId),
            size,
            color: colorName,
            color_id: color,
            sku: generateSku(listingId, size, colorName ?? color),
            price: parsedPrice,
          });
        }
      }

      const existingVariantsRes = await db.query(
        "SELECT id, size, color_id FROM listing_variants WHERE listing_id = $1",
        [listingId]
      );
      const existingByKey = new Map(
        existingVariantsRes.rows.map((row) => [
          buildVariantKey(row.size, row.color_id),
          { id: row.id, size: row.size, color_id: row.color_id },
        ])
      );

      const toInsert = [];
      const toUpdate = [];
      const desiredKeys = new Set(desiredVariants.keys());

      for (const [key, variant] of desiredVariants.entries()) {
        const existingVariant = existingByKey.get(key);
        if (existingVariant) {
          toUpdate.push({
            id: existingVariant.id,
            sku: variant.sku,
            price: variant.price,
          });
        } else {
          toInsert.push(variant);
        }
      }

      const toDeleteIds = existingVariantsRes.rows
        .filter((row) => !desiredKeys.has(buildVariantKey(row.size, row.color_id)))
        .map((row) => row.id);

      if (toDeleteIds.length) {
        await db.query("DELETE FROM listing_variants WHERE id = ANY($1)", [
          toDeleteIds,
        ]);
      }

      if (toUpdate.length) {
        const updateValues = toUpdate.map((_, idx) => {
          const offset = idx * 3;
          return `($${offset + 1},$${offset + 2},$${offset + 3})`;
        });
        const updateParams = toUpdate.flatMap((variant) => [
          variant.id,
          variant.sku,
          variant.price,
        ]);
await db.query(
  `
  UPDATE listing_variants AS lv
  SET sku = v.sku,
      price = v.price::NUMERIC,
      updated_at = NOW()
  FROM (
    VALUES ${updateValues.join(",")}
  ) AS v(id, sku, price)
  WHERE lv.id = v.id::BIGINT
  `,
  updateParams
);

      }

      if (toInsert.length) {
        const insertValues = toInsert.map((_, idx) => {
          const offset = idx * 6;
          return `($${offset + 1},$${offset + 2},$${offset + 3},$${offset + 4},$${offset + 5},$${offset + 6})`;
        });
        const insertParams = toInsert.flatMap((variant) => [
          variant.listing_id,
          variant.sku,
          variant.size,
          variant.color,
          variant.color_id,
          variant.price,
        ]);
        await db.query(
          `
          INSERT INTO listing_variants (listing_id, sku, size, color, color_id, price)
          VALUES ${insertValues.join(",")}
          `,
          insertParams
        );
      }

      const variants = Array.from(desiredVariants.values());

      if (Array.isArray(images)) {
        await db.query("DELETE FROM listing_images WHERE listing_id = $1", [listingId]);

        if (images.length) {
          const updatedVariantsRes = await db.query(
            "SELECT id, size, color_id FROM listing_variants WHERE listing_id = $1",
            [listingId]
          );
          const variantIdSet = new Set(updatedVariantsRes.rows.map((variant) => variant.id));
          const variantIdByKey = new Map(
            updatedVariantsRes.rows.map((variant) => [
              buildVariantKey(variant.size, variant.color_id),
              variant.id,
            ])
          );
          const tempVariantIdMap = new Map();
          variants.forEach((variant, index) => {
            const tempId = -(index + 1);
            const actualId = variantIdByKey.get(
              buildVariantKey(variant.size, variant.color_id)
            );
            if (actualId) {
              tempVariantIdMap.set(tempId, actualId);
            }
          });

          const values = images.map(
            (_, idx) => `($1,$${idx * 3 + 2},$${idx * 3 + 3},$${idx * 3 + 4})`
          );
          const params = [
            listingId,
            ...images.flatMap((image, idx) => {
              const candidateId = Number(image.variant_id);
              const resolvedVariantId = variantIdSet.has(candidateId)
                ? candidateId
                : tempVariantIdMap.get(candidateId);
              if (!resolvedVariantId) {
                throw new Error("Variante d'image invalide.");
              }
              return [resolvedVariantId, image.url, image.sort_order ?? idx];
            }),
          ];

          await db.query(
            `INSERT INTO listing_images (listing_id, variant_id, url, sort_order)
             VALUES ${values.join(",")}`,
            params
          );
        }
      }

      await db.query("COMMIT");
      transactionStarted = false;

      invalidateListingMeta(listingId);
      res.json(result.rows[0]);
    } catch (err) {
      if (transactionStarted) {
        await db.query("ROLLBACK");
      }

      console.error("Failed to update listing", err);
      const statusCode = err.statusCode || err.status || 500;
      res.status(statusCode).json({ message: err.message || "Erreur serveur" });
    }
  }
);

router.delete("/:id", authRequired, requireRole("seller"), async (req, res) => {
  const check = await db.query("SELECT seller_id FROM listings WHERE id = $1", [req.params.id]);
  if (!check.rows[0]) return res.status(404).json({ message: "Annonce introuvable" });
  if (check.rows[0].seller_id !== req.user.id)
    return res.status(403).json({ message: "Accès refusé" });

  await db.query(
    "UPDATE listings SET status = 'deleted', updated_at = NOW() WHERE id = $1",
    [req.params.id]
  );

  invalidateListingMeta(req.params.id);
  res.json({ message: "Annonce supprimée" });
});

router.delete(
  "/:id/permanent",
  authRequired,
  requireRole("seller"),
  async (req, res) => {
    const check = await db.query("SELECT seller_id FROM listings WHERE id = $1", [
      req.params.id,
    ]);

    if (!check.rows[0]) {
      return res.status(404).json({ message: "Annonce introuvable" });
    }

    if (check.rows[0].seller_id !== req.user.id) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    await db.query("DELETE FROM listings WHERE id = $1", [req.params.id]);

    invalidateListingMeta(req.params.id);
    res.json({ message: "Annonce supprimée définitivement" });
  }
);

module.exports = router;
