import mongoose from "mongoose";

const propertySchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    addressLine: { type: String, required: true },
    city: { type: String, required: true, index: true },
    state: { type: String, required: true },
    pincode: { type: String, default: "" },

    amenities: [{ type: String }],
    foodOptions: [{ type: String }],
    rules: [{ type: String }],
    images: [{ type: String }],

    status: { type: String, enum: ["PENDING", "APPROVED"], default: "PENDING", index: true },
  },
  { timestamps: true }
);

export default mongoose.model("Property", propertySchema);
