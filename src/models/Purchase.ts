import { Schema, model, models } from "mongoose";
const PurchaseSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 140 }, description: { type: String, trim: true, maxlength: 2000 }, image: String,
  category: { type: String, required: true }, estimatedPrice: { type: Number, required: true, min: 0 }, actualPrice: { type: Number, min: 0 }, currency: { type: String, default: "USD", maxlength: 5 }, productUrl: String,
  priority: { type: String, enum: ["low", "medium", "high", "urgent"], default: "medium" }, status: { type: String, enum: ["planning", "saving", "ready", "purchased", "cancelled"], default: "planning", index: true },
  plannedDate: Date, purchasedDate: Date, notes: { type: String, maxlength: 2000 },
  deletedAt: { type: Date, default: null, index: true }, permanentlyDeletedAt: { type: Date, default: null }
}, { timestamps: true });
PurchaseSchema.index({ userId: 1, status: 1, plannedDate: 1 });
export const Purchase = models.Purchase || model("Purchase", PurchaseSchema);
