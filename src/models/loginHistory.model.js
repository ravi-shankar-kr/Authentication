import mongoose from "mongoose";

const loginHistorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    businessId: { type: mongoose.Schema.Types.ObjectId, ref: "Business", index: true },
    email: { type: String, lowercase: true, trim: true },
    status: { type: String, enum: ["success", "failed"], required: true },
    reason: { type: String },
    ipAddress: { type: String },
    userAgent: { type: String },
  },
  { timestamps: true }
);

export const LoginHistory = mongoose.model("LoginHistory", loginHistorySchema);
