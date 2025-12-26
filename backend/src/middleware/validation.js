const { z } = require("zod");

const formatZodIssues = (error) =>
  error.errors.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message,
  }));

const validate = (schema, property = "body") => (req, res, next) => {
  try {
    console.log("RAW REQUEST BODY", req[property]);
    const parsed = schema.parse(req[property]);
    console.log("PARSED BODY", parsed);
    req[property] = parsed;
    next();
  } catch (err) {
    if (err instanceof z.ZodError) {
      console.log("ZOD ERROR", err);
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
