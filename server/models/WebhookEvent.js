import mongoose from "mongoose";

const webhookEventSchema = new mongoose.Schema(
  {
    eventId: { type: String, required: true, unique: true, trim: true },
    eventType: { type: String, required: true, trim: true },
    razorpayOrderId: { type: String, index: true },
    razorpayPaymentId: String,
    processedAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

// Automatically expire processed webhook deduplication records after 30 days
webhookEventSchema.index({ processedAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });

export default mongoose.models.WebhookEvent || mongoose.model("WebhookEvent", webhookEventSchema);
