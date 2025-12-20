// src/routes/uploadRoutes.js
const express = require("express");
const multer = require("multer");
const crypto = require("crypto");
const path = require("path");
const fs = require("fs");
const { authRequired } = require("../middleware/auth");
const { scanFile } = require("../services/malwareScanner");
const { quarantineDir, uploadsDir } = require("../config/storage");

const router = express.Router();

const MAX_FILE_SIZE = Number(process.env.UPLOAD_MAX_BYTES) || 5 * 1024 * 1024; // 5MB default
const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, quarantineDir);
  },
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}`;
    cb(null, unique);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE },
});

const cleanupFile = async (filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    try {
      await fs.promises.unlink(filePath);
    } catch (error) {
      console.warn("Unable to cleanup uploaded file", error);
    }
  }
};

const determineSafeFileName = (detectedType) => {
  const ext = detectedType?.ext ? `.${detectedType.ext}` : "";
  const random = crypto.randomUUID ? crypto.randomUUID() : crypto.randomBytes(16).toString("hex");
  return `${Date.now()}-${random}${ext}`;
};

const detectMimeType = async (filePath) => {
  const fd = await fs.promises.open(filePath, "r");
  const buffer = Buffer.alloc(4100);
  try {
    await fd.read(buffer, 0, 4100, 0);
  } finally {
    await fd.close();
  }

  const header = buffer.subarray(0, 12);
  if (header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }
  if (header.slice(0, 8).toString("hex") === "89504e470d0a1a0a") {
    return { mime: "image/png", ext: "png" };
  }
  const riff = header.slice(0, 4).toString("ascii");
  const webpMarker = header.slice(8, 12).toString("ascii");
  if (riff === "RIFF" && webpMarker === "WEBP") {
    return { mime: "image/webp", ext: "webp" };
  }
  const gif = header.slice(0, 3).toString("ascii");
  if (gif === "GIF") {
    return { mime: "image/gif", ext: "gif" };
  }

  return null;
};

router.post("/image", authRequired, upload.single("image"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "Aucun fichier" });
  }

  try {
    const detectedType = await detectMimeType(req.file.path);
    if (!detectedType || !allowedMimeTypes.has(detectedType.mime)) {
      await cleanupFile(req.file.path);
      return res.status(400).json({ message: "Type de fichier non supporté" });
    }

    const scanResult = await scanFile(req.file.path);
    if (!scanResult.clean) {
      await cleanupFile(req.file.path);
      return res.status(400).json({
        message: "Le fichier contient un contenu malveillant",
        details: scanResult.viruses,
      });
    }

    const safeFilename = determineSafeFileName(detectedType);
    const finalPath = path.join(uploadsDir, safeFilename);
    await fs.promises.rename(req.file.path, finalPath);

    const relativeUrl = "/uploads/" + safeFilename;
    const host = req.get("host");
    const absoluteUrl = host ? `${req.protocol}://${host}${relativeUrl}` : relativeUrl;
    return res.status(201).json({ url: absoluteUrl, path: relativeUrl });
  } catch (error) {
    await cleanupFile(req.file?.path);
    console.error("Upload processing failed", error);
    return res.status(500).json({ message: "Une erreur est survenue lors de l'upload" });
  }
});

router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ message: "Fichier trop volumineux" });
    }
    return res.status(400).json({ message: "Erreur lors du téléchargement" });
  }
  return next(err);
});

module.exports = router;
