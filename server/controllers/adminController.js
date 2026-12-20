import { adminService } from "../services/adminService.js";
import { getDiagnosticsSnapshot } from "../middleware/timing.js";
import { getDBStateLabel, isDBReady } from "../config/db.js";
import { getCatalogEpoch } from "../middleware/cache.js";

export const adminController = {
  async login(req, res, next) {
    try {
      const result = await adminService.loginAdmin(req.body);
      return res.json(result);
    } catch (err) {
      return next(err);
    }
  },

  diagnostics(_req, res) {
    return res.json({
      dbConnected: isDBReady(),
      dbState: getDBStateLabel(),
      catalogVersion: getCatalogEpoch(),
      diagnostics: getDiagnosticsSnapshot(),
    });
  },

  async dashboard(_req, res, next) {
    try {
      return res.json(await adminService.getDashboardStats());
    } catch (err) {
      return next(err);
    }
  },

  async listProducts(req, res, next) {
    try {
      return res.json(await adminService.listProducts(req.query));
    } catch (err) {
      return next(err);
    }
  },

  async createProduct(req, res, next) {
    try {
      const product = await adminService.createProduct(req.body);
      return res.status(201).json({ product });
    } catch (err) {
      return next(err);
    }
  },

  async updateProduct(req, res, next) {
    try {
      const product = await adminService.updateProduct(req.params.id, req.body);
      return res.json({ product });
    } catch (err) {
      return next(err);
    }
  },

  async deleteProduct(req, res, next) {
    try {
      const result = await adminService.deleteOrArchiveProduct(
        req.params.id,
        req.query.hard === "true"
      );
      return res.json(result);
    } catch (err) {
      return next(err);
    }
  },

  async listCategories(_req, res, next) {
    try {
      const categories = await adminService.listCategories();
      return res.json({ categories });
    } catch (err) {
      return next(err);
    }
  },

  async createCategory(req, res, next) {
    try {
      const category = await adminService.createCategory(req.body);
      return res.status(201).json({ category });
    } catch (err) {
      return next(err);
    }
  },

  async updateCategory(req, res, next) {
    try {
      const category = await adminService.updateCategory(req.params.id, req.body);
      return res.json({ category });
    } catch (err) {
      return next(err);
    }
  },

  async deleteCategory(req, res, next) {
    try {
      return res.json(await adminService.deleteCategory(req.params.id));
    } catch (err) {
      return next(err);
    }
  },

  async listInventory(req, res, next) {
    try {
      return res.json(await adminService.listInventory(req.query));
    } catch (err) {
      return next(err);
    }
  },

  async adjustInventory(req, res, next) {
    try {
      const inventory = await adminService.adjustInventory(req.params.productId, req.body);
      return res.json({ inventory });
    } catch (err) {
      return next(err);
    }
  },

  async listOrders(req, res, next) {
    try {
      return res.json(await adminService.listOrders(req.query));
    } catch (err) {
      return next(err);
    }
  },

  async updateOrderStatus(req, res, next) {
    try {
      const order = await adminService.updateOrderStatus(req.params.id, req.body);
      return res.json({ order });
    } catch (err) {
      return next(err);
    }
  },

  async assignPartner(req, res, next) {
    try {
      return res.json(await adminService.assignDeliveryPartner(req.params.id, req.body));
    } catch (err) {
      return next(err);
    }
  },

  async listShipments(req, res, next) {
    try {
      return res.json(await adminService.listShipments(req.query));
    } catch (err) {
      return next(err);
    }
  },

  async updateShipment(req, res, next) {
    try {
      const shipment = await adminService.updateShipment(req.params.id, req.body);
      return res.json({ shipment });
    } catch (err) {
      return next(err);
    }
  },

  async listPartners(_req, res, next) {
    try {
      const partners = await adminService.listDeliveryPartners();
      return res.json({ partners });
    } catch (err) {
      return next(err);
    }
  },

  async createPartner(req, res, next) {
    try {
      const partner = await adminService.createDeliveryPartner(req.body);
      return res.status(201).json({ partner });
    } catch (err) {
      return next(err);
    }
  },

  async updatePartner(req, res, next) {
    try {
      const partner = await adminService.updateDeliveryPartner(req.params.id, req.body);
      return res.json({ partner });
    } catch (err) {
      return next(err);
    }
  },

  async togglePartner(req, res, next) {
    try {
      const partner = await adminService.toggleDeliveryPartner(req.params.id);
      return res.json({ partner });
    } catch (err) {
      return next(err);
    }
  },

  async partnerHistory(req, res, next) {
    try {
      const shipments = await adminService.getPartnerHistory(req.params.id);
      return res.json({ shipments });
    } catch (err) {
      return next(err);
    }
  },
};
