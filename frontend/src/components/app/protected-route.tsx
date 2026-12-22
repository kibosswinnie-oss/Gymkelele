import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "@/lib/auth";

/**
 * Guards the signed-in area. While the session is being restored it shows a
 * quiet placeholder instead of a redirect, so a page reload does not bounce
 * the member back to the login screen.
 */
export function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="grid min-h-dvh place-items-center text-sm text-fg-dim">
        Restoring your session…
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
