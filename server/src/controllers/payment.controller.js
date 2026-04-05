import Payment from "../models/Payment.js";
import Booking from "../models/Booking.js";

export async function createPayment(req, res, next) {
  try {
    const { bookingId, amount, month } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      res.status(404);
      throw new Error("Booking not found");
    }
    const isTenant = String(booking.tenantId) === String(req.user._id);
    if (!isTenant && req.user.role !== "ADMIN") {
      res.status(403);
      throw new Error("Forbidden");
    }
    if (booking.status !== "CONFIRMED") {
      res.status(409);
      throw new Error("Booking is not active");
    }

    const payment = await Payment.create({
      bookingId,
      tenantId: booking.tenantId,
      propertyId: booking.propertyId,
      amount,
      month,
      status: "PAID",
    });

    res.status(201).json({ payment });
  } catch (e) {
    next(e);
  }
}

export async function myPayments(req, res, next) {
  try {
    const payments = await Payment.find({ tenantId: req.user._id })
      .populate("propertyId", "title city state")
      .sort({ paidAt: -1 });

    res.json({ payments });
  } catch (e) {
    next(e);
  }
}
