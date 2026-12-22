import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  CalendarCheck,
  ClipboardList,
  CreditCard,
  Dumbbell,
  LayoutDashboard,
  QrCode,
  ReceiptText,
  Settings,
  Shield,
  UserCircle2,
  Users,
} from "lucide-react";
import type { UserRole } from "@/lib/types";

export type AppNavItem = { href: string; label: string; icon: LucideIcon };

export const navByRole: Record<UserRole, AppNavItem[]> = {
  member: [
    { href: "/member/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/member/sessions", label: "Sessions", icon: CalendarCheck },
    { href: "/member/bookings", label: "My bookings", icon: ClipboardList },
    { href: "/member/memberships", label: "Memberships", icon: CreditCard },
    { href: "/member/payments", label: "Payments", icon: ReceiptText },
    { href: "/member/progress", label: "Progress", icon: BarChart3 },
    { href: "/member/profile", label: "Profile", icon: UserCircle2 },
  ],
  trainer: [
    { href: "/trainer/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/trainer/schedule", label: "Schedule", icon: CalendarCheck },
    { href: "/trainer/members", label: "Members", icon: Users },
    { href: "/trainer/attendance", label: "Attendance", icon: QrCode },
    { href: "/trainer/profile", label: "Profile", icon: UserCircle2 },
  ],
  gym_admin: [
    { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/members", label: "Members", icon: Users },
    { href: "/admin/trainers", label: "Trainers", icon: Dumbbell },
    { href: "/admin/sessions", label: "Sessions", icon: CalendarCheck },
    { href: "/admin/bookings", label: "Bookings", icon: ClipboardList },
    { href: "/admin/memberships", label: "Plans", icon: CreditCard },
    { href: "/admin/payments", label: "Payments", icon: ReceiptText },
    { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
    { href: "/admin/settings", label: "Settings", icon: Settings },
  ],
  super_admin: [
    { href: "/super-admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/super-admin/gyms", label: "Gyms", icon: Dumbbell },
    { href: "/super-admin/users", label: "Users", icon: Users },
    { href: "/super-admin/settings", label: "Settings", icon: Shield },
  ],
};

export const roleLabel: Record<UserRole, string> = {
  super_admin: "Super Admin",
  gym_admin: "Gym Admin",
  trainer: "Trainer",
  member: "Member",
};
