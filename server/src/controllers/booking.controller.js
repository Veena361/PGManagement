import Booking from "../models/Booking.js";
import Room from "../models/Room.js";
import Property from "../models/Property.js";

export async function createBooking(req, res, next) {
  try {
    const { roomId, checkInDate, months } = req.body;

    const room = await Room.findById(roomId);
    if (!room) {
      res.status(404);
      throw new Error("Room not found");
    }
    if (room.availableBeds <= 0) {
      res.status(409);
      throw new Error("No beds available in this room");
    }

    const property = await Property.findById(room.propertyId);
    if (!property || property.status !== "APPROVED") {
      res.status(404);
      throw new Error("Property not available");
    }

    // Decrement available beds (simple locking approach: atomic update)
    const updated = await Room.findOneAndUpdate(
      { _id: roomId, availableBeds: { $gt: 0 } },
      { $inc: { availableBeds: -1 } },
      { new: true }
    );
    if (!updated) {
      res.status(409);
      throw new Error("No beds available (race condition)");
    }

    const total = Number(months) * Number(updated.pricePerMonth);

    const booking = await Booking.create({
      tenantId: req.user._id,
      propertyId: property._id,
      roomId: updated._id,
      checkInDate: new Date(checkInDate),
      months,
      total,
      status: "CONFIRMED",
    });

    res.status(201).json({ booking });
  } catch (e) {
    next(e);
  }
}

export async function cancelBooking(req, res, next) {
  try {
    const { id } = req.params;
    const booking = await Booking.findById(id);
    if (!booking) {
      res.status(404);
      throw new Error("Booking not found");
    }
    const isTenant = String(booking.tenantId) === String(req.user._id);
    if (!isTenant && req.user.role !== "ADMIN") {
      res.status(403);
      throw new Error("Forbidden");
    }

    if (booking.status === "CANCELLED") return res.json({ booking });

    booking.status = "CANCELLED";
    await booking.save();

    await Room.findByIdAndUpdate(booking.roomId, { $inc: { availableBeds: 1 } });

    res.json({ booking });
  } catch (e) {
    next(e);
  }
}

export async function myBookings(req, res, next) {
  try {
    const bookings = await Booking.find({ tenantId: req.user._id })
      .populate("propertyId", "title city state")
      .populate("roomId", "type pricePerMonth")
      .sort({ createdAt: -1 });

    res.json({ bookings });
  } catch (e) {
    next(e);
  }
}

export async function ownerBookings(req, res, next) {
  try {
    // bookings for properties owned by this owner
    const props = await Property.find({ ownerId: req.user._id }).select("_id");
    const ids = props.map(p => p._id);
    const bookings = await Booking.find({ propertyId: { $in: ids } })
      .populate("tenantId", "name email phone")
      .populate("propertyId", "title city state")
      .populate("roomId", "type pricePerMonth")
      .sort({ createdAt: -1 });

    res.json({ bookings });
  } catch (e) {
    next(e);
  }
}
