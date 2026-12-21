import mongoose from "mongoose";

const variantSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    sku: { type: String, required: true, trim: true },
    regularPrice: { type: Number, required: true, min: 0 },
    salePrice: { type: Number, required: true, min: 0 },
    stock: { type: Number, default: 0, min: 0 },
    isDefault: { type: Boolean, default: false },
  },
  { _id: false }
);

const ingredientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, default: "", trim: true },
    detail: { type: String, default: "", trim: true },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    sku: { type: String, required: true, unique: true, trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
    categorySlug: { type: String, required: true, lowercase: true, trim: true },
    categoryName: { type: String, required: true, trim: true },
    shortDescription: { type: String, default: "" },
    fullDescription: { type: String, default: "" },
    regularPrice: { type: Number, required: true, min: 0 },
    salePrice: { type: Number, required: true, min: 0 },
    discountPercentage: { type: Number, default: 0, min: 0, max: 100 },
    primaryImage: { type: String, required: true },
    galleryImages: [{ type: String }],
    variants: [variantSchema],
    sizeQuantity: { type: String, default: "" },
    ingredients: [ingredientSchema],
    benefits: [{ type: String }],
    usageInstructions: { type: String, default: "" },
    specifications: [
      {
        _id: false,
        key: String,
        value: String,
      },
    ],
    badges: [{ type: String }],
    stockQuantity: { type: Number, default: 0, min: 0 },
    isBestseller: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    isCombo: { type: Boolean, default: false },
    comboHighlight: { type: String, default: "" },
    comboItems: [
      {
        productId: { type: String, default: "" },
        slug: { type: String, default: "" },
        name: { type: String, required: true },
        sizeQuantity: { type: String, default: "" },
        primaryImage: { type: String, default: "" },
      },
    ],
    isActive: { type: Boolean, default: true },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
  },
  { timestamps: true }
);

// Compound indexes tailored to actual storefront + admin query shapes
productSchema.index({ isActive: 1, categorySlug: 1, isBestseller: -1, createdAt: -1 });
productSchema.index({ isActive: 1, categorySlug: 1, salePrice: 1 });
productSchema.index({ isActive: 1, isBestseller: -1, createdAt: -1 });
productSchema.index({ isActive: 1, isFeatured: 1 });
productSchema.index({ isActive: 1, isCombo: 1, createdAt: -1 });
productSchema.index({ isActive: 1, salePrice: 1 });
productSchema.index({ isActive: 1, discountPercentage: -1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ name: "text", shortDescription: "text", categoryName: "text" });

export default mongoose.models.Product || mongoose.model("Product", productSchema);
