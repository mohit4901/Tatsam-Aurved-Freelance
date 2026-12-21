import Category from "../models/Category.js";
import Product from "../models/Product.js";

const CARD_PROJECTION =
  "name slug sku categorySlug categoryName shortDescription regularPrice salePrice discountPercentage primaryImage sizeQuantity badges stockQuantity isBestseller isFeatured isCombo comboHighlight comboItems variants";

export const catalogRepository = {
  findActiveCategories() {
    return Category.find({ isActive: true }).sort({ displayOrder: 1 }).lean();
  },

  suggestActiveProducts(regex, limit = 6) {
    return Product.find({
      isActive: true,
      $or: [{ name: regex }, { categoryName: regex }, { shortDescription: regex }],
    })
      .select("name slug categoryName salePrice regularPrice primaryImage")
      .limit(limit)
      .lean();
  },

  async findPaginatedProducts({ filter, sortObj, page, limit }) {
    const [products, total] = await Promise.all([
      Product.find(filter)
        .select(CARD_PROJECTION)
        .sort(sortObj)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);
    return { products, total };
  },

  async findProductWithRelated(slug) {
    const product = await Product.findOne({ slug, isActive: true }).lean();
    if (!product) return null;
    const related = await Product.find({
      isActive: true,
      slug: { $ne: slug },
    })
      .select(CARD_PROJECTION)
      .sort({ isBestseller: -1 })
      .limit(4)
      .lean();
    return { product, related };
  },
};
