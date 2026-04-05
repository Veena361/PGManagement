import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { signToken } from "../lib/jwt.js";
import { setAuthCookie, clearAuthCookie } from "../lib/cookies.js";

export async function register(req, res, next) {
  try {
    const { name, email, phone, password, role } = req.body;

    const exists = await User.findOne({ email });
    if (exists) {
      res.status(409);
      throw new Error("Email already registered");
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, phone: phone || "", passwordHash, role });

    const token = signToken({ id: user._id });
    setAuthCookie(res, token);

    res.status(201).json({
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role },
    });
  } catch (e) {
    next(e);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      res.status(401);
      throw new Error("Invalid email or password");
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      res.status(401);
      throw new Error("Invalid email or password");
    }

    const token = signToken({ id: user._id });
    setAuthCookie(res, token);

    res.json({
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role },
    });
  } catch (e) {
    next(e);
  }
}

export async function logout(req, res, next) {
  try {
    clearAuthCookie(res);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
}

export async function me(req, res) {
  res.json({ user: req.user });
}
