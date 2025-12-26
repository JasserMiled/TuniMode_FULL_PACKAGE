const { z } = require("zod");

const toPositiveInt = z.preprocess((val) => {
  const num = Number(val);
  return Number.isNaN(num) ? val : num;
}, z.number().int().positive());

const quantitySchema = z
  .preprocess((val) => {
    if (val === undefined || val === null || val === "") return 1;
    const num = Number(val);
    return Number.isNaN(num) ? val : num;
  }, z.number().int().min(1))
  .default(1);

const addSchema = z.object({
  variant_id: toPositiveInt,
  quantity: quantitySchema,
});

const removeSchema = z.object({
  variant_id: toPositiveInt,
});

const syncSchema = z.object({
  items: z
    .array(
      z.object({
        variant_id: toPositiveInt,
        quantity: quantitySchema,
      })
    )
    .default([]),
});

module.exports = {
  addSchema,
  removeSchema,
  syncSchema,
};
