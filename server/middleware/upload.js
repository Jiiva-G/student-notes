// middleware/upload.js: Multer settings (where to save, which files, how big)
import multer from "multer";
import path from "path";
import crypto from "crypto";

const storage = multer.diskStorage({
  destination: "uploads/",
  // unique name so two uploads never overwrite each other
  filename: (req, file, cb) =>
    cb(null, `${Date.now()}-${crypto.randomInt(1e6)}${path.extname(file.originalname).toLowerCase()}`),
});

const ALLOWED = ["application/pdf", "image/jpeg", "image/png"];

const fileFilter = (req, file, cb) => {
  if (ALLOWED.includes(file.mimetype)) return cb(null, true);
  const err = new Error("Only PDF, JPG or PNG files are allowed");
  err.status = 400;
  cb(err);
};

export default multer({ storage, fileFilter, limits: { fileSize: 2 * 1024 * 1024 } }); // 2 MB
