import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";
import HomePage from "@/pages/home";
import PricingPage from "@/pages/pricing";
import GymsPage from "@/pages/gyms";
import LoginPage from "@/pages/login";
import RegisterPage from "@/pages/register";
import NotFoundPage from "@/pages/not-found";
import MemberDashboard from "@/pages/member/dashboard";
import MemberBookings from "@/pages/member/bookings";
import MemberMemberships from "@/pages/member/memberships";
import MemberPayments from "@/pages/member/payments";
import { AppShell } from "@/components/app/app-shell";
import { ProtectedRoute } from "@/components/app/protected-route";

/** New route: start at the top, or jump to the #anchor when the link has one. */
function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/gyms" element={<GymsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/member" element={<AppShell />}>
            <Route index element={<Navigate to="/member/dashboard" replace />} />
            <Route path="dashboard" element={<MemberDashboard />} />
            <Route path="bookings" element={<MemberBookings />} />
            <Route path="memberships" element={<MemberMemberships />} />
            <Route path="payments" element={<MemberPayments />} />
          </Route>
        </Route>

        {/* Admin, trainer and super-admin workspaces come in the next milestone. */}
        <Route path="/admin/*" element={<Navigate to="/member/dashboard" replace />} />
        <Route path="/trainer/*" element={<Navigate to="/member/dashboard" replace />} />
        <Route path="/super-admin/*" element={<Navigate to="/member/dashboard" replace />} />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
