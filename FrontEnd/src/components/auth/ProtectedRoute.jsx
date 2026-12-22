// FrontEnd/src/components/auth/ProtectedRoute.jsx
import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export function ProtectedRoute({ children }) {
  const { isAuthenticated, loading, isConfigured } = useAuth();
  const location = useLocation();

  // If Supabase env vars are not yet configured locally/in preview, let the page render
  // gracefully rather than trapping the user on an unusable login screen.
  if (!isConfigured) {
    return children;
  }

  if (loading) {
    return (
      <div className="min-h-[60dvh] flex items-center justify-center">
        <div className="flex items-center gap-2.5 text-sm text-muted">
          <Loader2 size={18} className="animate-spin text-accent" aria-hidden="true" />
          <span>Checking your session...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
