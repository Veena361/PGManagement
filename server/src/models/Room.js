import mongoose from "mongoose";

const roomSchema = new mongoose.Schema(
  {
    propertyId: { type: mongoose.Schema.Types.ObjectId, ref: "Property", required: true, index: true },
    type: { type: String, enum: ["SINGLE", "DOUBLE", "TRIPLE"], required: true, index: true },
    totalBeds: { type: Number, required: true },
    availableBeds: { type: Number, required: true },
    pricePerMonth: { type: Number, required: true, index: true },
  },
  { timestamps: true }
);

export default mongoose.model("Room", roomSchema);
