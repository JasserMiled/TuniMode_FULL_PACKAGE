// src/server.js
const app = require("./app");
const config = require("./config");

const PORT = process.env.PORT || config.server.port || 4000;

app.listen(PORT, () => {
  console.log(`TuniMode API running on port ${PORT}`);
});
