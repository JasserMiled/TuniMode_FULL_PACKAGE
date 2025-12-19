// src/db.js
const { Pool } = require("pg");
const config = require("./config");

const pool = new Pool({
  connectionString: config.db.url,
  ssl: config.db.ssl,
});

pool.on("error", (err) => {
  console.error("Erreur inattendue du pool PG", err);
  process.exit(-1);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
};
