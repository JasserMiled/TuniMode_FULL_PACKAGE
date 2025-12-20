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
  withTransaction: async (callback) => {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");
      const result = await callback(client);
      await client.query("COMMIT");
      return result;
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  },
};
