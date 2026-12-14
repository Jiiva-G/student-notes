// components/ProtectedRoute.jsx: only logged-in users see the page.
// Note: this only HIDES the page. The real security is the auth middleware on the server.
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  // remember where the user wanted to go, so Login can send them back
  return user ? children : <Navigate to="/login" replace state={{ from: location.pathname }} />;
}
