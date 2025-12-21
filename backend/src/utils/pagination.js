const MAX_LIMIT = 100;
const DEFAULT_LIMIT = 20;

const parsePaginationParams = (query = {}) => {
  const rawPage = Number.parseInt(query.page, 10);
  const rawLimit = Number.parseInt(query.limit, 10);
  const rawOffset = Number.parseInt(query.offset, 10);

  const limit = Number.isNaN(rawLimit)
    ? DEFAULT_LIMIT
    : Math.max(1, Math.min(rawLimit, MAX_LIMIT));

  if (!Number.isNaN(rawOffset) && rawOffset >= 0) {
    return {
      page: Math.floor(rawOffset / limit) + 1,
      limit,
      offset: rawOffset,
    };
  }

  const page = Number.isNaN(rawPage) || rawPage < 1 ? 1 : rawPage;

  return {
    page,
    limit,
    offset: (page - 1) * limit,
  };
};

const parseFieldsParam = (fieldsParam, allowedFields) => {
  if (!Array.isArray(allowedFields) || allowedFields.length === 0) {
    return [];
  }

  if (!fieldsParam) {
    return allowedFields;
  }

  const requested = String(fieldsParam)
    .split(",")
    .map((field) => field.trim())
    .filter(Boolean);

  const filtered = requested.filter((field) => allowedFields.includes(field));

  return filtered.length > 0 ? filtered : allowedFields;
};

const applyFieldSelection = (rows, fields) => {
  if (!Array.isArray(rows)) return [];

  const safeFields = Array.isArray(fields) && fields.length > 0 ? fields : null;

  return rows.map((row) => {
    if (!safeFields) return row;

    const selection = {};
    for (const field of safeFields) {
      if (Object.prototype.hasOwnProperty.call(row, field)) {
        selection[field] = row[field];
      }
    }
    return selection;
  });
};

module.exports = {
  MAX_LIMIT,
  DEFAULT_LIMIT,
  parsePaginationParams,
  parseFieldsParam,
  applyFieldSelection,
};
