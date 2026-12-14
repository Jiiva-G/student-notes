// models/Note.js: the shape of one note in MongoDB
import mongoose from "mongoose";

export const SUBJECTS = ["Maths", "Physics", "Chemistry", "Computer Science", "English", "Other"];

const noteSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Title is required"], trim: true, maxlength: 120 },
    content: { type: String, default: "", maxlength: 5000 },
    subject: { type: String, enum: SUBJECTS, default: "Other" },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, // owner
    file: { type: String, default: "" },     // e.g. /uploads/1734161234567-123456.pdf
    fileName: { type: String, default: "" }, // original name, to show in the UI
  },
  { timestamps: true } // adds createdAt and updatedAt
);

export default mongoose.model("Note", noteSchema);
