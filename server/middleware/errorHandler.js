// middleware/errorHandler.js: one place that turns every error into a clean JSON reply
import multer from "multer";

// eslint-disable-next-line no-unused-vars
export default function errorHandler(err, req, res, next) {
  // Mongoose validation (e.g. empty title, unknown subject)
  if (err.name === "ValidationError") {
    const message = Object.values(err.errors).map((e) => e.message).join(", ");
    return res.status(400).json({ message });
  }
  // A bad id in the URL, e.g. /api/notes/abc
  if (err.name === "CastError") return res.status(400).json({ message: "Invalid id" });
  // Duplicate unique field, e.g. same email registered twice
  if (err.code === 11000) return res.status(409).json({ message: "Email is already registered" });
  // Multer: file too large, wrong field name, etc.
  if (err instanceof multer.MulterError) {
    const message = err.code === "LIMIT_FILE_SIZE" ? "File is too large (max 2 MB)" : err.message;
    return res.status(400).json({ message });
  }
  // Errors we created ourselves with a status (e.g. wrong file type)
  if (err.status && err.status < 500) return res.status(err.status).json({ message: err.message });

  console.error(err); // full detail in the server terminal only
  res.status(500).json({ message: "Something went wrong" });
}
