const isPlainObject = (value) =>
  Object.prototype.toString.call(value) === "[object Object]";

const mapValue = (value, mapping) => {
  if (Array.isArray(value)) {
    return value.map((item) => mapValue(item, mapping));
  }

  if (!isPlainObject(value)) {
    return value;
  }

  return Object.entries(value).reduce((acc, [key, val]) => {
    const mappedKey = mapping[key] || key;

    if (Object.prototype.hasOwnProperty.call(acc, mappedKey) && mappedKey !== key) {
      return acc;
    }

    acc[mappedKey] = mapValue(val, mapping);
    return acc;
  }, {});
};

const mapBody = (mapping = {}) => (req, res, next) => {
  if (!req.body || typeof req.body !== "object") {
    return next();
  }

  req.body = mapValue(req.body, mapping);
  return next();
};

module.exports = {
  mapBody,
};
