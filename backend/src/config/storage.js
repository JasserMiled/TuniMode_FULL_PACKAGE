const fs = require("fs");
const path = require("path");

const storageRoot =
  process.env.UPLOAD_ROOT || path.join(process.cwd(), "storage");

const quarantineDir = path.join(storageRoot, "quarantine");
const uploadsDir = path.join(storageRoot, "uploads");

[storageRoot, quarantineDir, uploadsDir].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

module.exports = {
  storageRoot,
  quarantineDir,
  uploadsDir,
};
