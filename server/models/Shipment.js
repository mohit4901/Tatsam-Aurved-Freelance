import mongoose from "mongoose";

const shipmentHistorySchema = new mongoose.Schema(
  {
    status: String,
    location: String,
    note: String,
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const shipmentSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true, unique: true },
    orderNumber: { type: String, required: true, index: true },
    deliveryPartner: { type: mongoose.Schema.Types.ObjectId, ref: "DeliveryPartner", default: null },
    trackingNumber: { type: String, default: "" },
    status: {
      type: String,
      enum: [
        "PENDING_ASSIGNMENT",
        "ASSIGNED",
        "PICKED_UP",
        "IN_TRANSIT",
        "OUT_FOR_DELIVERY",
        "DELIVERED",
        "FAILED",
        "RETURNED",
      ],
      default: "PENDING_ASSIGNMENT",
    },
    estimatedDelivery: { type: String, default: "3–7 business days" },
    history: [shipmentHistorySchema],
  },
  { timestamps: true }
);

shipmentSchema.index({ status: 1, updatedAt: -1 });
shipmentSchema.index({ deliveryPartner: 1, updatedAt: -1 });

// Keep embedded shipment tracking events bounded (max 30 latest entries)
shipmentSchema.pre("save", function boundShipmentHistory() {
  if (Array.isArray(this.history) && this.history.length > 30) {
    this.history = this.history.slice(-30);
  }
});

export default mongoose.models.Shipment || mongoose.model("Shipment", shipmentSchema);
