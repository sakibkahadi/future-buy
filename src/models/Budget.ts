import { Schema, model, models } from "mongoose";
const BudgetSchema = new Schema({ userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true }, amount: { type: Number, required: true, min: 0 }, currency: { type: String, default: "USD" } }, { timestamps: true });
export const Budget = models.Budget || model("Budget", BudgetSchema);
