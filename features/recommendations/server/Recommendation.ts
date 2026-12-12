import mongoose, { Document, Model, Schema } from "mongoose";

export interface IRecommendation extends Document {
  userId: mongoose.Types.ObjectId;
  kind?: "movie" | "tv" | "anime";
  theme?: string;
  items: unknown[];
  fingerprint?: string;
  attemptedAt: Date;
  generatedAt?: Date;
}

const RecommendationSchema = new Schema<IRecommendation>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    kind: { type: String, enum: ["movie", "tv", "anime"] },
    theme: { type: String },
    items: { type: [Schema.Types.Mixed], default: [] },
    fingerprint: { type: String },
    attemptedAt: { type: Date, required: true },
    generatedAt: { type: Date },
  },
  { timestamps: true },
);

export const Recommendation: Model<IRecommendation> =
  mongoose.models.Recommendation ||
  mongoose.model<IRecommendation>("Recommendation", RecommendationSchema);
