// middleware/auth.js: the "security guard". Runs before every protected route.
import jwt from "jsonwebtoken";

export default function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) return res.status(401).json({ message: "Please log in" });

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET); // { id, iat, exp }
    next(); // token is fine → go on to the route
  } catch {
    res.status(401).json({ message: "Token invalid or expired, please log in again" });
  }
}
