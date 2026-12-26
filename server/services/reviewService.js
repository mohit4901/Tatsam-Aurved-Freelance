import Review from "../models/Review.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import User from "../models/User.js";
import { isDBReady } from "../config/db.js";
import { bumpCatalogEpoch } from "../middleware/cache.js";
import { AppError } from "../middleware/errorHandler.js";

function emptySummary() {
  return {
    averageRating: 0,
    totalReviews: 0,
    distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  };
}

export const reviewService = {
  async listProductReviews(slug) {
    const cleanSlug = String(slug || "").trim().toLowerCase();
    if (!cleanSlug) throw new AppError("Product slug is required", 400);
    if (!isDBReady()) {
      return { reviews: [], summary: emptySummary() };
    }

    const reviews = await Review.find({ productSlug: cleanSlug, isApproved: true })
      .select("reviewerName rating title comment verifiedPurchase createdAt updatedAt")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let sum = 0;
    for (const r of reviews) {
      const bucket = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 0)));
      distribution[bucket] += 1;
      sum += bucket;
    }

    const totalReviews = reviews.length;
    const averageRating = totalReviews > 0 ? Number((sum / totalReviews).toFixed(1)) : 0;

    return {
      reviews,
      summary: { averageRating, totalReviews, distribution },
    };
  },

  async submitReview({ userId, slug, body = {} }) {
    const cleanSlug = String(slug || "").trim().toLowerCase();
    const rating = Math.round(Number(body.rating));
    const title = String(body.title || "").trim().slice(0, 120);
    const comment = String(body.comment || "").trim().slice(0, 1200);

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new AppError("Rating must be between 1 and 5 stars", 400);
    }
    if (comment.length < 5) {
      throw new AppError("Please write at least 5 characters in your review", 400);
    }

    const [product, user] = await Promise.all([
      Product.findOne({ slug: cleanSlug, isActive: true }).select("_id slug").lean(),
      User.findById(userId).select("name").lean(),
    ]);
    if (!product) throw new AppError("Product not found", 404);
    if (!user) throw new AppError("Customer account not found", 404);

    // Server-side Verified Buyer check — never trust frontend flag
    const paidOrder = await Order.findOne({
      user: userId,
      "items.productSlug": cleanSlug,
      paymentStatus: "PAID",
      orderStatus: { $ne: "CANCELLED" },
    })
      .select("_id")
      .lean();

    const review = await Review.findOneAndUpdate(
      { user: userId, productSlug: cleanSlug },
      {
        $set: {
          product: product._id,
          reviewerName: user.name || "Customer",
          rating,
          title,
          comment,
          verifiedPurchase: Boolean(paidOrder),
          isApproved: false,
        },
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    ).lean();

    bumpCatalogEpoch();
    const listData = await this.listProductReviews(cleanSlug);
    return {
      review,
      pendingApproval: true,
      message: "Thank you! Your review has been submitted for approval.",
      ...listData,
    };
  },

  async listAllReviewsAdmin() {
    const reviews = await Review.find()
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();
    return { reviews };
  },

  async toggleApprovalAdmin(id, isApproved) {
    const review = await Review.findByIdAndUpdate(
      id,
      { $set: { isApproved: Boolean(isApproved) } },
      { returnDocument: "after" }
    ).lean();
    if (!review) throw new AppError("Review not found", 404);
    bumpCatalogEpoch();
    return { review };
  },

  async deleteReviewAdmin(id) {
    const removed = await Review.findByIdAndDelete(id).lean();
    if (!removed) throw new AppError("Review not found", 404);
    bumpCatalogEpoch();
    return { ok: true };
  },
};
