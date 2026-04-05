import Room from "../models/Room.js";
import Property from "../models/Property.js";

export async function createRoom(req, res, next) {
  try {
    const { propertyId, type, totalBeds, pricePerMonth } = req.body;
    const property = await Property.findById(propertyId);
    if (!property) {
      res.status(404);
      throw new Error("Property not found");
    }
    const isOwner = String(property.ownerId) === String(req.user._id);
    if (!isOwner && req.user.role !== "ADMIN") {
      res.status(403);
      throw new Error("Forbidden");
    }

    const room = await Room.create({
      propertyId,
      type,
      totalBeds,
      availableBeds: totalBeds,
      pricePerMonth,
    });

    res.status(201).json({ room });
  } catch (e) {
    next(e);
  }
}

export async function updateRoom(req, res, next) {
  try {
    const { id } = req.params;
    const room = await Room.findById(id);
    if (!room) {
      res.status(404);
      throw new Error("Room not found");
    }
    const property = await Property.findById(room.propertyId);
    const isOwner = property && String(property.ownerId) === String(req.user._id);
    if (!isOwner && req.user.role !== "ADMIN") {
      res.status(403);
      throw new Error("Forbidden");
    }

    if (req.body.totalBeds !== undefined && req.body.availableBeds === undefined) {
      // keep ratio safe: if expanding, increase available by delta; if shrinking, clamp
      const delta = Number(req.body.totalBeds) - room.totalBeds;
      room.availableBeds = Math.max(0, room.availableBeds + delta);
    }

    Object.assign(room, req.body);
    // sanity clamp
    room.availableBeds = Math.min(room.availableBeds, room.totalBeds);
    await room.save();

    res.json({ room });
  } catch (e) {
    next(e);
  }
}

export async function deleteRoom(req, res, next) {
  try {
    const { id } = req.params;
    const room = await Room.findById(id);
    if (!room) {
      res.status(404);
      throw new Error("Room not found");
    }
    const property = await Property.findById(room.propertyId);
    const isOwner = property && String(property.ownerId) === String(req.user._id);
    if (!isOwner && req.user.role !== "ADMIN") {
      res.status(403);
      throw new Error("Forbidden");
    }
    await room.deleteOne();
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
}
