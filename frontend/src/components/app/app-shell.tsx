import { Link, NavLink, Outlet, useNavigate } from "react-router";
import {
  CalendarDays,
  CreditCard,
  Dumbbell,
  LayoutDashboard,
  LogOut,
  Ticket,
  User,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/cn";

const links = [
  { to: "/member/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/member/bookings", label: "Bookings", icon: CalendarDays },
  { to: "/member/memberships", label: "Memberships", icon: Ticket },
  { to: "/member/payments", label: "Payments", icon: CreditCard },
];

/** Shared frame for the signed-in member area. */
export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function onSignOut() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <header className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-xl">
        <div className="shell flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-lg bg-lime text-lime-ink">
              <Dumbbell className="size-4.5" strokeWidth={2.4} aria-hidden />
            </span>
            <span className="text-[15px] font-bold tracking-tight">GYMFLOW</span>
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 rounded-full border border-line-strong bg-surface-2 px-3 py-1.5 text-xs text-fg-muted sm:flex">
              <User className="size-3.5" aria-hidden />
              {user?.fullName}
            </span>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-3 py-1.5 text-xs font-medium text-fg-muted transition-colors hover:border-danger/40 hover:text-danger"
            >
              <LogOut className="size-3.5" aria-hidden />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="shell flex flex-1 flex-col gap-6 py-8 lg:flex-row">
        <nav
          aria-label="Member"
          className="flex gap-1 overflow-x-auto rounded-xl border border-line bg-surface/60 p-1.5 lg:h-fit lg:w-56 lg:flex-col"
        >
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  "flex shrink-0 items-center gap-2 rounded-lg px-3 py-2.5 text-sm transition-colors",
                  isActive
                    ? "bg-lime/12 font-medium text-lime"
                    : "text-fg-muted hover:bg-white/5 hover:text-fg",
                )
              }
            >
              <link.icon className="size-4" aria-hidden />
              {link.label}
            </NavLink>
          ))}
        </nav>

        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
