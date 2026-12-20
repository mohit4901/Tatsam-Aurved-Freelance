import { authService } from "../services/authService.js";

export const authController = {
  async register(req, res, next) {
    try {
      const result = await authService.registerCustomer(req.body);
      return res.status(201).json(result);
    } catch (err) {
      return next(err);
    }
  },

  async login(req, res, next) {
    try {
      const result = await authService.loginCustomer(req.body);
      return res.json(result);
    } catch (err) {
      return next(err);
    }
  },

  async me(req, res, next) {
    try {
      const user = await authService.getProfile(req.user.id);
      return res.json({ user });
    } catch (err) {
      return next(err);
    }
  },

  async updateProfile(req, res, next) {
    try {
      const user = await authService.updateProfile(req.user.id, req.body);
      return res.json({ user });
    } catch (err) {
      return next(err);
    }
  },

  async addAddress(req, res, next) {
    try {
      const addresses = await authService.addAddress(req.user.id, req.body);
      return res.status(201).json({ addresses });
    } catch (err) {
      return next(err);
    }
  },

  async deleteAddress(req, res, next) {
    try {
      const addresses = await authService.removeAddress(req.user.id, req.params.addressId);
      return res.json({ addresses });
    } catch (err) {
      return next(err);
    }
  },

  async toggleWishlist(req, res, next) {
    try {
      const wishlist = await authService.toggleWishlist(req.user.id, req.params.productId);
      return res.json({ wishlist });
    } catch (err) {
      return next(err);
    }
  },
};
