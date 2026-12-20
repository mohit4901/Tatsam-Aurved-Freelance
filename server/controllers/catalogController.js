import {
  getBusinessConfig,
  getCategories,
  getProductDetailBySlug,
  listProducts,
  suggestProducts,
} from "../services/catalogService.js";

export const catalogController = {
  businessConfig(_req, res) {
    return res.json(getBusinessConfig());
  },

  async categories(_req, res, next) {
    try {
      const result = await getCategories();
      return res.json(result);
    } catch (err) {
      return next(err);
    }
  },

  async suggest(req, res, next) {
    try {
      const result = await suggestProducts(req.query.q);
      return res.json(result);
    } catch (err) {
      return next(err);
    }
  },

  async products(req, res, next) {
    try {
      const result = await listProducts(req.query);
      return res.json(result);
    } catch (err) {
      return next(err);
    }
  },

  async productBySlug(req, res, next) {
    try {
      const result = await getProductDetailBySlug(req.params.slug);
      return res.json(result);
    } catch (err) {
      return next(err);
    }
  },
};
