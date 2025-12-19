// src/server.js
const app = require("./app");
const config = require("./config");

const PORT = config.server.port;

app.listen(PORT, () => {
  console.log(`TuniMode API running on http://localhost:${PORT}`);
});
