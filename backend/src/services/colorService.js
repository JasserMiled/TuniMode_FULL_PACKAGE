const colorModel = require("../models/colorModel");

const getAvailableColors = async () => {
  return colorModel.findAll();
};

const normalizeColorIds = async (colors) => {
  if (!Array.isArray(colors) || colors.length === 0) {
    return [];
  }

  const available = await colorModel.findAll();
  const availableById = new Map(
    available.map((color) => [Number(color.id), color])
  );

  const normalized = [];
  const seen = new Set();

  for (const color of colors) {
    const parsed = Number(color);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      const err = new Error(`Identifiant couleur invalide: ${color}`);
      err.statusCode = 400;
      throw err;
    }

    const match = availableById.get(parsed);
    if (!match) {
      const availableIds = available.map((c) => c.id).join(", ");
      const err = new Error(
        `La couleur "${color}" n'est pas disponible. IDs autorisés : ${availableIds}.`
      );
      err.statusCode = 400;
      throw err;
    }

    if (!seen.has(match.id)) {
      normalized.push(match.id);
      seen.add(match.id);
    }
  }

  return normalized;
};

const getColorsByIds = async (colors) => {
  if (!Array.isArray(colors) || colors.length === 0) {
    return [];
  }

  const available = await colorModel.findAll();
  const availableById = new Map(
    available.map((color) => [Number(color.id), color])
  );

  const resolved = [];
  const seen = new Set();

  for (const color of colors) {
    const parsed = Number(color);
    if (!Number.isInteger(parsed) || parsed <= 0) continue;

    const match = availableById.get(parsed);
    if (!match || seen.has(match.id)) continue;

    resolved.push(match);
    seen.add(match.id);
  }

  return resolved;
};

module.exports = {
  getAvailableColors,
  normalizeColorIds,
  getColorsByIds,
};
