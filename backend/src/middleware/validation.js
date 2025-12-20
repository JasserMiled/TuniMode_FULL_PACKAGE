const { z } = require("zod");

const formatZodIssues = (error) =>
  error.errors.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message,
  }));

const validate = (schema, property = "body") => (req, res, next) => {
  try {
    const parsed = schema.parse(req[property]);
    req[property] = parsed;
    next();
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({
        message: "Données invalides",
        details: formatZodIssues(err),
      });
    }

    return next(err);
  }
};

module.exports = {
  validate,
};
