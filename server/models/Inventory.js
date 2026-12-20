import mongoose from "mongoose";

const historyEntrySchema = new mongoose.Schema(
  {
    delta: Number,
    reason: String,
    note: String,
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const inventorySchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true, unique: true },
    sku: { type: String, required: true, index: true },
    stockQuantity: { type: Number, required: true, default: 0, min: 0 },
    reservedQuantity: { type: Number, default: 0, min: 0 },
    lowStockThreshold: { type: Number, default: 15, min: 0 },
    history: [historyEntrySchema],
  },
  { timestamps: true }
);

inventorySchema.index({ stockQuantity: 1, lowStockThreshold: 1 });

// Keep embedded audit history bounded (max 50 latest events)
inventorySchema.pre("save", function boundHistory() {
  if (Array.isArray(this.history) && this.history.length > 50) {
    this.history = this.history.slice(-50);
  }
});

export default mongoose.models.Inventory || mongoose.model("Inventory", inventorySchema);
