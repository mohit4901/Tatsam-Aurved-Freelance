import mongoose from "mongoose";

const deliveryPartnerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, default: "", trim: true },
    vehicleType: { type: String, default: "Van / Bike", trim: true },
    servicePincodes: [{ type: String }],
    isActive: { type: Boolean, default: true },
    totalAssigned: { type: Number, default: 0, min: 0 },
    totalDelivered: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

deliveryPartnerSchema.index({ isActive: 1, createdAt: -1 });

export default mongoose.models.DeliveryPartner ||
  mongoose.model("DeliveryPartner", deliveryPartnerSchema);
