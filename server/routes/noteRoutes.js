// routes/noteRoutes.js: CRUD + search/filter + upload for notes.
// Mounted at /api/notes behind the auth middleware, so req.user.id is always set here.
import { Router } from "express";
import fs from "fs/promises";
import path from "path";
import Note, { SUBJECTS } from "../models/Note.js";
import upload from "../middleware/upload.js";

const router = Router();

// Only these fields may come from the client (user and file are set by the server)
const pickFields = (body = {}) => {
  const data = {};
  for (const key of ["title", "content", "subject"]) {
    if (body[key] !== undefined) data[key] = body[key];
  }
  return data;
};

// Delete an uploaded file from disk (ignore it if it is already gone)
const removeFile = async (filePath) => {
  if (!filePath) return;
  await fs.unlink(path.join("uploads", path.basename(filePath))).catch(() => {});
};

// Escape characters that have a special meaning in a regular expression
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const updateOptions = { returnDocument: "after", runValidators: true };

// GET /api/notes/subjects → the list for the dropdown
router.get("/subjects", (req, res) => res.json(SUBJECTS));

// READ all (with search + filter): GET /api/notes?search=react&subject=Maths
router.get("/", async (req, res) => {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  const subject = typeof req.query.subject === "string" ? req.query.subject : "";
  const filter = { user: req.user.id }; // always only MY notes

  if (search) filter.title = { $regex: escapeRegex(search), $options: "i" };
  if (subject && subject !== "All") filter.subject = subject;

  const notes = await Note.find(filter).sort({ updatedAt: -1 });
  res.json(notes);
});

// READ one: GET /api/notes/:id
router.get("/:id", async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, user: req.user.id });
  if (!note) return res.status(404).json({ message: "Note not found" });
  res.json(note);
});

// CREATE: POST /api/notes
router.post("/", async (req, res) => {
  const data = pickFields(req.body);
  if (!data.title?.trim()) return res.status(400).json({ message: "Title is required" });
  const note = await Note.create({ ...data, user: req.user.id });
  res.status(201).json(note);
});

// UPDATE: PUT /api/notes/:id
router.put("/:id", async (req, res) => {
  const data = pickFields(req.body);
  if (data.title !== undefined && !String(data.title).trim()) {
    return res.status(400).json({ message: "Title cannot be empty" });
  }
  const note = await Note.findOneAndUpdate({ _id: req.params.id, user: req.user.id }, data, updateOptions);
  if (!note) return res.status(404).json({ message: "Note not found" });
  res.json(note);
});

// DELETE: DELETE /api/notes/:id (also removes its file)
router.delete("/:id", async (req, res) => {
  const note = await Note.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!note) return res.status(404).json({ message: "Note not found" });
  await removeFile(note.file);
  res.json({ message: "Note deleted", id: note._id });
});

// UPLOAD: POST /api/notes/:id/upload (form field name must be "file")
router.post("/:id/upload", upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No file uploaded" });

  const note = await Note.findOne({ _id: req.params.id, user: req.user.id });
  if (!note) {
    await removeFile(req.file.filename); // don't keep files for notes that aren't yours
    return res.status(404).json({ message: "Note not found" });
  }

  await removeFile(note.file); // replace the old file, if any
  note.file = `/uploads/${req.file.filename}`;
  note.fileName = req.file.originalname;
  await note.save();
  res.json(note);
});

export default router;
