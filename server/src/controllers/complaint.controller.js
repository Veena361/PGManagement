import Complaint from "../models/Complaint.js";
import Property from "../models/Property.js";
import Booking from "../models/Booking.js";

export async function createComplaint(req, res, next) {
  try {
    const { propertyId, bookingId, subject, message } = req.body;

    const property = await Property.findById(propertyId);
    if (!property) {
      res.status(404);
      throw new Error("Property not found");
    }

    if (bookingId) {
      const booking = await Booking.findById(bookingId);
      if (!booking || String(booking.tenantId) !== String(req.user._id)) {
        res.status(403);
        throw new Error("Invalid booking");
      }
    }

    const complaint = await Complaint.create({
      tenantId: req.user._id,
      propertyId,
      bookingId: bookingId || undefined,
      subject,
      message,
    });

    res.status(201).json({ complaint });
  } catch (e) {
    next(e);
  }
}

export async function myComplaints(req, res, next) {
  try {
    const complaints = await Complaint.find({ tenantId: req.user._id })
      .populate("propertyId", "title city state")
      .sort({ createdAt: -1 });

    res.json({ complaints });
  } catch (e) {
    next(e);
  }
}

export async function ownerComplaints(req, res, next) {
  try {
    const props = await Property.find({ ownerId: req.user._id }).select("_id");
    const ids = props.map(p => p._id);
    const complaints = await Complaint.find({ propertyId: { $in: ids } })
      .populate("tenantId", "name email phone")
      .populate("propertyId", "title city state")
      .sort({ createdAt: -1 });

    res.json({ complaints });
  } catch (e) {
    next(e);
  }
}

export async function updateComplaintStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const complaint = await Complaint.findById(id);
    if (!complaint) {
      res.status(404);
      throw new Error("Complaint not found");
    }

    if (req.user.role === "OWNER") {
      const property = await Property.findById(complaint.propertyId);
      if (!property || String(property.ownerId) !== String(req.user._id)) {
        res.status(403);
        throw new Error("Forbidden");
      }
    } else if (req.user.role !== "ADMIN") {
      res.status(403);
      throw new Error("Forbidden");
    }

    complaint.status = status;
    await complaint.save();

    res.json({ complaint });
  } catch (e) {
    next(e);
  }
}
