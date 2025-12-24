const adModel = require("../models/adModel");
const sizeService = require("./sizeService");
const { getCategoryWithChildren } = require("./categoryService");

const createAd = async ({ title, categoryId, sizeId, price }) => {
  const sizeValid = await sizeService.validateSizeForCategory(categoryId, sizeId);

  if (!sizeValid) {
    const error = new Error("Size not allowed for this category");
    error.code = "SIZE_CATEGORY_MISMATCH";
    throw error;
  }

  return adModel.insertAd({ title, categoryId, sizeId, price });
};

const listAds = async ({ categoryId, sizeId, limit, offset }) => {
  let categoryIds;
  if (categoryId) {
    categoryIds = await getCategoryWithChildren(categoryId);
    if (!categoryIds.length) {
      return { data: [], total: 0 };
    }
  }

  const [data, total] = await Promise.all([
    adModel.findAds({ categoryIds, sizeId, limit, offset }),
    adModel.countAds({ categoryIds, sizeId }),
  ]);

  return { data, total };
};

module.exports = {
  createAd,
  listAds,
};
