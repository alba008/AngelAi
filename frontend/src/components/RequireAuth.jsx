// src/components/RequireAuth.jsx
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function RequireAuth({ children }) {
  const { user, ready } = useAuth();
  const loc = useLocation();
  if (!ready) return null;               // or a spinner
  if (!user)  return <Navigate to="/login" state={{ from: loc }} replace />;
  return children;
}
