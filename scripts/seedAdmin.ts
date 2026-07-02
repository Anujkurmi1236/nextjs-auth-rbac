/**
 * Creates (or promotes) an admin user from env vars.
 * Run with: npm run seed:admin
 */
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { User } from "../src/models/User";

async function main() {
  const uri = process.env.MONGODB_URI;
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!uri || !email || !password) {
    throw new Error(
      "MONGODB_URI, SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be set in .env"
    );
  }

  await mongoose.connect(uri);

  const existing = await User.findOne({ email });
  if (existing) {
    existing.role = "admin";
    await existing.save();
    console.log(`Promoted existing user ${email} to admin.`);
  } else {
    const hashed = await bcrypt.hash(password, 12);
    await User.create({ name: "Admin", email, password: hashed, role: "admin" });
    console.log(`Created admin user ${email}.`);
  }

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
