import mongoose, { Schema, model, models, Document } from "mongoose";
import type { Role } from "@/types";

export interface UserDocument extends Document {
  name: string;
  email: string;
  password: string; // bcrypt hash, never returned in API responses
  role: Role;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
  },
  { timestamps: true }
);

// Never leak the password hash even if a caller forgets .select("-password")
userSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete (ret as { password?: string }).password;
    return ret;
  },
});

export const User =
  (models.User as mongoose.Model<UserDocument>) ||
  model<UserDocument>("User", userSchema);
