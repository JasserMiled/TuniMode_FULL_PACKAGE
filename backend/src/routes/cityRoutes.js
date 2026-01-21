

const express = require("express");
const db = require("../db");

const router = express.Router();

const buildCityTree = (rows) => {
  const nodes = rows.map((row) => ({ ...row, children: [] }));
  const byId = new Map();
  nodes.forEach((node) => byId.set(node.id, node));

  const roots = [];
  nodes.forEach((node) => {
    if (node.parent_id) {
      const parent = byId.get(node.parent_id);
      if (parent) {
        parent.children.push(node);
      } else {
        roots.push(node);
      }
    } else {
      roots.push(node);
    }
  });

  return roots;
};

router.get("/", async (req, res) => {
	
  try {
	  console.log("🔥 cityRoutes LOADED");
    const search = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const params = [];
    let sql = "SELECT id, name FROM cities WHERE parent_id IS NOT NULL";

    if (search) {
      params.push(`%${search}%`);
      sql += ` AND name ILIKE $${params.length}`;
    }

    sql += " ORDER BY name ASC";

    const { rows } = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error("GET /api/cities failed", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

router.get("/tree", async (_req, res) => {
  try {
    const result = await db.query(
      "SELECT id, name, slug, parent_id FROM cities ORDER BY parent_id NULLS FIRST, name ASC"
    );
    const tree = buildCityTree(result.rows);
    res.json(tree);
  } catch (err) {
    console.error("GET /api/cities/tree failed", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

module.exports = router;
