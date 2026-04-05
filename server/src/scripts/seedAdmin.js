import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { connectDB } from "../lib/db.js";
import User from "../models/User.js";

dotenv.config();

const email = "admin@pg.local";
const password = "Admin@123";

await connectDB(process.env.MONGODB_URI);

const exists = await User.findOne({ email });
if (exists) {
  console.log("Admin already exists:", email);
  process.exit(0);
}

const passwordHash = await bcrypt.hash(password, 10);
await User.create({ name: "Admin", email, phone: "", passwordHash, role: "ADMIN" });

console.log("Seeded admin:");
console.log("email:", email);
console.log("password:", password);

process.exit(0);
