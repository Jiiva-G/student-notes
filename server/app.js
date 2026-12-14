// app.js: builds the Express app (no database connection here, so tests can reuse it)
import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import noteRoutes from "./routes/noteRoutes.js";
import auth from "./middleware/auth.js";
import errorHandler from "./middleware/errorHandler.js";

const app = express();

// 1. Allow the React app (another origin) to call this API
// (a trailing slash in CLIENT_URL would break CORS, so we remove it)
app.use(cors({ origin: (process.env.CLIENT_URL || "http://localhost:5173").replace(/\/$/, "") }));

// 2. Read JSON bodies into req.body
app.use(express.json());

// 3. Serve uploaded files: http://localhost:5000/uploads/<file name>
app.use("/uploads", express.static("uploads"));

// 4. Routes
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/notes", auth, noteRoutes); // every notes route needs a valid token

// 5. Unknown route → 404 (after all routes)
app.use((req, res) => res.status(404).json({ message: "Route not found" }));

// 6. Error handler → always LAST
app.use(errorHandler);

export default app;
