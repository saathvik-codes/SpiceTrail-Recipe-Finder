import { Schema, model, Document, Types } from "mongoose";

export interface FavoriteDocument extends Document {
  user: Types.ObjectId;
  mealId: string;
  mealName: string;
  mealThumb: string;
  createdAt: Date;
}

const favoriteSchema = new Schema<FavoriteDocument>({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  mealId: { type: String, required: true, trim: true, maxlength: 32 },
  mealName: { type: String, required: true, trim: true, maxlength: 160 },
  mealThumb: { type: String, required: true, maxlength: 500 },
  createdAt: { type: Date, default: Date.now },
});

favoriteSchema.index({ user: 1, mealId: 1 }, { unique: true });

export const Favorite = model<FavoriteDocument>("Favorite", favoriteSchema);
