import { orderService } from "../services/orderService.js";

export const orderController = {
  async placeCod(req, res, next) {
    try {
      const idempotencyKey = req.headers["x-idempotency-key"]?.toString();
      const order = await orderService.placeCodOrder({
        userId: req.user.id,
        body: req.body,
        idempotencyKey,
      });
      return res.status(201).json({ order });
    } catch (err) {
      return next(err);
    }
  },

  async createRazorpay(req, res, next) {
    try {
      const data = await orderService.createRazorpayOrder({
        userId: req.user.id,
        items: req.body.items,
        useCoins: Boolean(req.body.useCoins),
        coinsToRedeem: req.body.coinsToRedeem,
        couponCode: req.body.couponCode,
      });
      return res.json(data);
    } catch (err) {
      return next(err);
    }
  },

  async verifyRazorpay(req, res, next) {
    try {
      const idempotencyKey = req.headers["x-idempotency-key"]?.toString();
      const order = await orderService.verifyRazorpayAndCreateOrder({
        userId: req.user.id,
        body: req.body,
        idempotencyKey,
      });
      return res.status(201).json({ order });
    } catch (err) {
      return next(err);
    }
  },

  async razorpayWebhook(req, res, next) {
    try {
      const rawBody = req.rawBody || Buffer.from(JSON.stringify(req.body || {}));
      const signature = req.headers["x-razorpay-signature"]?.toString();
      const eventIdHeader = req.headers["x-razorpay-event-id"]?.toString();
      const result = await orderService.processRazorpayWebhook({
        rawBody,
        signature,
        eventIdHeader,
      });
      return res.json(result);
    } catch (err) {
      return next(err);
    }
  },

  async myOrders(req, res, next) {
    try {
      const orders = await orderService.getMyOrders(req.user.id);
      return res.json({ orders });
    } catch (err) {
      return next(err);
    }
  },

  async orderById(req, res, next) {
    try {
      const data = await orderService.getOrderDetails(req.params.id, req.user.id);
      return res.json(data);
    } catch (err) {
      return next(err);
    }
  },
};
