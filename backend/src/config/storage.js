const fs = require("fs");
const path = require("path");

const storageRoot =
  process.env.UPLOAD_ROOT ||
  path.join(__dirname, "..", "..", "storage");

const quarantineDir = path.join(storageRoot, "quarantine");
const uploadsDir = path.join(storageRoot, "uploads");

[quarantineDir, uploadsDir].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

module.exports = {
  storageRoot,
  quarantineDir,
  uploadsDir,
};
