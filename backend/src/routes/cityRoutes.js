

const express = require("express");
const db = require("../db");

const router = express.Router();

router.get("/", async (req, res) => {
	
  try {
	  console.log("🔥 cityRoutes LOADED");
    const search = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const params = [];
    let sql = "SELECT id, name FROM cities";

    if (search) {
      params.push(`%${search}%`);
      sql += ` WHERE name ILIKE $${params.length}`;
    }

    sql += " ORDER BY name ASC";

    const { rows } = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error("GET /api/cities failed", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

module.exports = router;
