// src/components/ProtectedRoute.jsx
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, hydrated } = useAuth(); // hydrated: finished /me fetch
  const loc = useLocation();
  if (!hydrated) return null; // or a spinner
  if (!user) return <Navigate to="/login" replace state={{ from: loc }} />;
  return children;
}
