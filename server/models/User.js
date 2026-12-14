// models/User.js: the shape of one user in MongoDB
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true, // MongoDB rejects a second user with the same email (error code 11000)
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true }, // stores the bcrypt HASH, never the real password
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
