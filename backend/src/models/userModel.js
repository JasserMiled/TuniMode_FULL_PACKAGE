const db = require("../db");

const accountCte = `
  WITH accounts AS (
    SELECT
      u.id,
      u.email,
      u.password_hash,
      u.first_name,
      u.last_name,
      CONCAT_WS(' ', u.first_name, u.last_name) AS name,
      u.phone,
      u.avatar_url,
      u.address,
      u.city_id,
      ct.name AS city,
      u.role,
      u.is_blocked,
      u.created_at,
      u.updated_at,
      s.id AS seller_id,
      s.shop_name,
      s.is_verified,
      s.description AS seller_description,
      s.shipping_price,
      s.free_shipping_threshold,
      s.delivery_available,
      s.pickup_on_site,
      s.payment_in_person,
      s.payment_online,
      s.commission_paid,
      c.id AS client_id,
      c.profile_name
    FROM users u
    LEFT JOIN sellers s ON s.user_id = u.id
    LEFT JOIN clients c ON c.user_id = u.id
    LEFT JOIN cities ct ON ct.id = u.city_id
  )
`;

const baseUserFields = [
  "a.id",
  "a.email",
  "a.first_name",
  "a.last_name",
  "a.name",
  "a.phone",
  "a.avatar_url",
  "a.address",
  "a.city_id",
  "a.city",
  "a.role",
  "a.is_blocked",
  "a.created_at",
  "a.updated_at",
  "a.shop_name",
  "a.is_verified",
  "a.seller_description",
  "a.shipping_price",
  "a.free_shipping_threshold",
  "a.delivery_available",
  "a.pickup_on_site",
  "a.payment_in_person",
  "a.payment_online",
  "a.commission_paid",
  "a.profile_name",
].join(", ");

function buildSelect({ includePassword = false } = {}) {
  const passwordField = includePassword ? ", a.password_hash" : "";
  return `SELECT ${baseUserFields}${passwordField} FROM accounts a`;
}

async function getUserByEmail(email, options = {}) {
  const query = `${accountCte} ${buildSelect(options)} WHERE LOWER(a.email) = LOWER($1)`;
  const { rows } = await db.query(query, [email]);
  return rows[0];
}

async function getSellerByShopName(shopName, options = {}) {
  const query = `${accountCte} ${buildSelect(options)} WHERE LOWER(a.shop_name) = LOWER($1)`;
  const { rows } = await db.query(query, [shopName]);
  return rows[0];
}

async function getClientByProfileName(profileName, options = {}) {
  const query = `${accountCte} ${buildSelect(options)} WHERE LOWER(a.profile_name) = LOWER($1)`;
  const { rows } = await db.query(query, [profileName]);
  return rows[0];
}

async function getUserById(userId, options = {}) {
  const { includePassword = false, role } = options;
  const params = [userId];
  let whereClause = "WHERE a.id = $1";

  if (role) {
    params.push(role);
    whereClause += ` AND a.role = $${params.length}`;
  }

  const query = `${accountCte} ${buildSelect({ includePassword })} ${whereClause}`;
  const { rows } = await db.query(query, params);
  return rows[0];
}

async function listUsers(limit = 100) {
  const query = `${accountCte} ${buildSelect()} ORDER BY a.created_at DESC LIMIT $1`;
  const { rows } = await db.query(query, [limit]);
  return rows;
}

async function createUser({
  firstName,
  lastName,
  name,
  email,
  passwordHash,
  role,
  phone,
  address,
  cityId,
  avatarUrl,
  storeName,
  description,
  profileName,
}) {
  const normalizedEmail = String(email).toLowerCase();
  const [resolvedFirstName, resolvedLastName] = resolveNames(firstName, lastName, name);
  const resolvedCityId = cityId ?? 1;

  const userResult = await db.query(
    `INSERT INTO users (email, password_hash, first_name, last_name, phone, role, avatar_url, address, city_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING id`,
    [
      normalizedEmail,
      passwordHash,
      resolvedFirstName,
      resolvedLastName,
      phone,
      role,
      avatarUrl || null,
      address || null,
      resolvedCityId,
    ]
  );

  const userId = userResult.rows[0].id;

  if (role === "seller") {
    await db.query(
      `INSERT INTO sellers (user_id, shop_name, description) VALUES ($1, $2, $3)`,
      [userId, storeName || null, description || null]
    );
  } else {
    await db.query(
      `INSERT INTO clients (user_id, profile_name) VALUES ($1, $2)`,
      [userId, profileName || resolvedFirstName || null]
    );
  }

  return getUserById(userId, { role });
}

async function updateUser(userId, role, {
  first_name,
  last_name,
  name,
  address,
  city_id,
  email,
  phone,
  avatar_url,
  password_hash,
  shop_name,
  description,
  profile_name,
  shipping_price,
  free_shipping_threshold,
  delivery_available,
  pickup_on_site,
  payment_in_person,
  payment_online,
}) {
  const userUpdates = [];
  const userValues = [];
  let idx = 1;

  const [resolvedFirstName, resolvedLastName] = resolveNames(first_name, last_name, name);

  if (resolvedFirstName !== undefined) {
    userUpdates.push(`first_name = $${idx++}`);
    userValues.push(resolvedFirstName);
  }
  if (resolvedLastName !== undefined) {
    userUpdates.push(`last_name = $${idx++}`);
    userValues.push(resolvedLastName);
  }
  if (address !== undefined) {
    userUpdates.push(`address = $${idx++}`);
    userValues.push(address || null);
  }
  if (city_id !== undefined) {
    userUpdates.push(`city_id = $${idx++}`);
    userValues.push(city_id ?? null);
  }
  if (email !== undefined) {
    userUpdates.push(`email = $${idx++}`);
    userValues.push(String(email).toLowerCase());
  }
  if (phone !== undefined) {
    userUpdates.push(`phone = $${idx++}`);
    userValues.push(phone || null);
  }
  if (avatar_url !== undefined) {
    userUpdates.push(`avatar_url = $${idx++}`);
    userValues.push(avatar_url || null);
  }
  if (password_hash !== undefined) {
    userUpdates.push(`password_hash = $${idx++}`);
    userValues.push(password_hash);
  }

  if (userUpdates.length) {
    userValues.push(userId);
    const userQuery = `UPDATE users SET ${userUpdates.join(", ")}, updated_at = NOW() WHERE id = $${idx} RETURNING id`;
    await db.query(userQuery, userValues);
  }

  const roleUpdates = [];
  const roleValues = [];
  idx = 1;

  if (role === "seller") {
    if (shop_name !== undefined) {
      roleUpdates.push(`shop_name = $${idx++}`);
      roleValues.push(shop_name || null);
    }
    if (description !== undefined) {
      roleUpdates.push(`description = $${idx++}`);
      roleValues.push(description || null);
    }
    if (shipping_price !== undefined) {
      roleUpdates.push(`shipping_price = $${idx++}`);
      roleValues.push(shipping_price ?? 0);
    }
    if (free_shipping_threshold !== undefined) {
      roleUpdates.push(`free_shipping_threshold = $${idx++}`);
      roleValues.push(free_shipping_threshold ?? 0);
    }
    if (delivery_available !== undefined) {
      roleUpdates.push(`delivery_available = $${idx++}`);
      roleValues.push(Boolean(delivery_available));
    }
    if (pickup_on_site !== undefined) {
      roleUpdates.push(`pickup_on_site = $${idx++}`);
      roleValues.push(Boolean(pickup_on_site));
    }
    if (payment_in_person !== undefined) {
      roleUpdates.push(`payment_in_person = $${idx++}`);
      roleValues.push(Boolean(payment_in_person));
    }
    if (payment_online !== undefined) {
      roleUpdates.push(`payment_online = $${idx++}`);
      roleValues.push(Boolean(payment_online));
    }
    if (roleUpdates.length) {
      roleValues.push(userId);
      await db.query(
        `UPDATE sellers SET ${roleUpdates.join(", ")}, updated_at = NOW() WHERE user_id = $${idx} RETURNING id`,
        roleValues
      );
    }

    if (delivery_available !== undefined || pickup_on_site !== undefined) {
      await db.query(
        `UPDATE listings
         SET delivery_available = COALESCE($1, delivery_available),
             pickup_on_site = COALESCE($2, pickup_on_site),
             updated_at = NOW()
         WHERE seller_id = $3`,
        [delivery_available ?? null, pickup_on_site ?? null, userId]
      );
    }
  } else if (role === "client") {
    if (profile_name !== undefined) {
      roleUpdates.push(`profile_name = $${idx++}`);
      roleValues.push(profile_name || resolvedFirstName || null);
    }
    if (roleUpdates.length) {
      roleValues.push(userId);
      await db.query(
        `UPDATE clients SET ${roleUpdates.join(", ")}, updated_at = NOW() WHERE user_id = $${idx} RETURNING id`,
        roleValues
      );
    }
  }

  return getUserById(userId, { role });
}

async function deleteUserById(userId) {
  const user = await getUserById(userId);
  if (!user) return;

  await db.query(`DELETE FROM users WHERE id = $1`, [userId]);
}

function resolveNames(firstName, lastName, fallback) {
  if (firstName !== undefined || lastName !== undefined) {
    return [firstName ?? null, lastName ?? null];
  }

  if (fallback !== undefined) {
    return [fallback, null];
  }

  return [undefined, undefined];
}

module.exports = {
  createUser,
  deleteUserById,
  getClientByProfileName,
  getSellerByShopName,
  getUserByEmail,
  getUserById,
  listUsers,
  updateUser,
};
