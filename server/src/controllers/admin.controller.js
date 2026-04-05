import Property from "../models/Property.js";
import User from "../models/User.js";
import Complaint from "../models/Complaint.js";

export async function listPendingProperties(req, res, next) {
  try {
    const properties = await Property.find({ status: "PENDING" })
      .populate("ownerId", "name email phone")
      .sort({ createdAt: -1 });
    res.json({ properties });
  } catch (e) {
    next(e);
  }
}

export async function approveProperty(req, res, next) {
  try {
    const { id } = req.params;
    const property = await Property.findById(id);
    if (!property) {
      res.status(404);
      throw new Error("Property not found");
    }
    property.status = "APPROVED";
    await property.save();
    res.json({ property });
  } catch (e) {
    next(e);
  }
}

export async function listUsers(req, res, next) {
  try {
    const users = await User.find().select("-passwordHash").sort({ createdAt: -1 }).limit(500);
    res.json({ users });
  } catch (e) {
    next(e);
  }
}

export async function listComplaints(req, res, next) {
  try {
    const complaints = await Complaint.find()
      .populate("tenantId", "name email")
      .populate("propertyId", "title city state")
      .sort({ createdAt: -1 })
      .limit(500);
    res.json({ complaints });
  } catch (e) {
    next(e);
  }
}
