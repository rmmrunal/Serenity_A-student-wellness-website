import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../state/AuthContext.jsx";

export default function ProtectedRoute({ children }) {
  const { ready, isAuthenticated } = useContext(AuthContext);

  if (!ready) return <div className="p-6 text-slate-300">Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/auth" replace />;
  return children;
}

