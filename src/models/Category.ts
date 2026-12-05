import { Schema, model, models } from "mongoose";
const CategorySchema = new Schema({ userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true }, name: { type: String, required: true, trim: true }, icon: { type: String, default: "Tag" }, color: { type: String, default: "#64748b" }, description: String }, { timestamps: true });
CategorySchema.index({ userId: 1, name: 1 }, { unique: true });
export const Category = models.Category || model("Category", CategorySchema);
