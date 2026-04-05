import mongoose from "mongoose";

const complaintSchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    propertyId: { type: mongoose.Schema.Types.ObjectId, ref: "Property", required: true, index: true },
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: "Booking" },

    subject: { type: String, required: true },
    message: { type: String, required: true },
    status: { type: String, enum: ["OPEN", "IN_PROGRESS", "RESOLVED"], default: "OPEN", index: true },
  },
  { timestamps: true }
);

export default mongoose.model("Complaint", complaintSchema);
