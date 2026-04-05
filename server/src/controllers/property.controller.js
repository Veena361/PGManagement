import Property from "../models/Property.js";
import Room from "../models/Room.js";

export async function createProperty(req, res, next) {
  try {
    const payload = req.body;
    const property = await Property.create({
      ...payload,
      ownerId: req.user._id,
      status: req.user.role === "ADMIN" ? "APPROVED" : "PENDING",
    });
    res.status(201).json({ property });
  } catch (e) {
    next(e);
  }
}

export async function updateProperty(req, res, next) {
  try {
    const { id } = req.params;
    const property = await Property.findById(id);
    if (!property) {
      res.status(404);
      throw new Error("Property not found");
    }
    const isOwner = String(property.ownerId) === String(req.user._id);
    if (!isOwner && req.user.role !== "ADMIN") {
      res.status(403);
      throw new Error("Forbidden");
    }

    Object.assign(property, req.body);
    if (req.user.role !== "ADMIN") property.status = "PENDING"; // re-review on edits
    await property.save();

    res.json({ property });
  } catch (e) {
    next(e);
  }
}

export async function deleteProperty(req, res, next) {
  try {
    const { id } = req.params;
    const property = await Property.findById(id);
    if (!property) {
      res.status(404);
      throw new Error("Property not found");
    }
    const isOwner = String(property.ownerId) === String(req.user._id);
    if (!isOwner && req.user.role !== "ADMIN") {
      res.status(403);
      throw new Error("Forbidden");
    }

    await Room.deleteMany({ propertyId: property._id });
    await property.deleteOne();

    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
}

export async function listProperties(req, res, next) {
  try {
    const { q, city, roomType, minPrice, maxPrice, amenities } = req.query;

    const query = { status: "APPROVED" };

    if (q) {
      query.$or = [
        { title: { $regex: String(q), $options: "i" } },
        { description: { $regex: String(q), $options: "i" } },
        { city: { $regex: String(q), $options: "i" } },
      ];
    }
    if (city) query.city = { $regex: String(city), $options: "i" };

    // For room-based filters we need to aggregate; keep it simple:
    // 1) find matching room propertyIds based on filters, then query properties.
    let propertyIdsFromRooms = null;

    if (roomType || minPrice !== undefined || maxPrice !== undefined) {
      const roomQuery = {};
      if (roomType) roomQuery.type = roomType;
      if (minPrice !== undefined || maxPrice !== undefined) {
        roomQuery.pricePerMonth = {};
        if (minPrice !== undefined) roomQuery.pricePerMonth.$gte = Number(minPrice);
        if (maxPrice !== undefined) roomQuery.pricePerMonth.$lte = Number(maxPrice);
      }
      const rooms = await Room.find(roomQuery).select("propertyId");
      propertyIdsFromRooms = [...new Set(rooms.map(r => String(r.propertyId)))];
      query._id = { $in: propertyIdsFromRooms };
    }

    if (amenities) {
      const list = String(amenities).split(",").map(s => s.trim()).filter(Boolean);
      if (list.length) query.amenities = { $all: list };
    }

    const properties = await Property.find(query)
      .sort({ createdAt: -1 })
      .limit(200);

    // attach a quick room summary (min price + availability)
    const ids = properties.map(p => p._id);
    const rooms = await Room.find({ propertyId: { $in: ids } });
    const roomsByProp = new Map();
    for (const r of rooms) {
      const key = String(r.propertyId);
      const arr = roomsByProp.get(key) || [];
      arr.push(r);
      roomsByProp.set(key, arr);
    }

    const enriched = properties.map(p => {
      const rs = roomsByProp.get(String(p._id)) || [];
      const min = rs.length ? Math.min(...rs.map(x => x.pricePerMonth)) : null;
      const beds = rs.reduce((sum, x) => sum + (x.availableBeds || 0), 0);
      return { ...p.toObject(), minPricePerMonth: min, availableBeds: beds };
    });

    res.json({ properties: enriched });
  } catch (e) {
    next(e);
  }
}

export async function getProperty(req, res, next) {
  try {
    const { id } = req.params;
    const property = await Property.findById(id);
    if (!property || (property.status !== "APPROVED" && req.user?.role !== "ADMIN" && String(property.ownerId) !== String(req.user?._id))) {
      res.status(404);
      throw new Error("Property not found");
    }

    const rooms = await Room.find({ propertyId: property._id }).sort({ pricePerMonth: 1 });
    res.json({ property, rooms });
  } catch (e) {
    next(e);
  }
}

export async function myProperties(req, res, next) {
  try {
    const query = req.user.role === "ADMIN" ? {} : { ownerId: req.user._id };
    const properties = await Property.find(query).sort({ createdAt: -1 });
    res.json({ properties });
  } catch (e) {
    next(e);
  }
}
