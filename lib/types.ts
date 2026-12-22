export type UserRole = "super_admin" | "gym_admin" | "trainer" | "member";
export type GymRole = "gym_admin" | "trainer" | "member";
export type GymStatus = "pending" | "pending_approval" | "active" | "suspended" | "rejected" | "deactivated";
export type MembershipStatus = "pending" | "active" | "expired" | "cancelled";
export type BookingStatus = "confirmed" | "cancelled" | "attended" | "no_show";
export type PaymentStatus = "pending" | "successful" | "failed" | "cancelled" | "refunded";
export type SessionStatus = "scheduled" | "cancelled" | "completed";
export type Availability = "available" | "almost_full" | "full" | "cancelled";

export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  role: UserRole;
};

export type GymMembership = {
  gym_id: string;
  role: GymRole;
  status: string;
  gym?: { id: string; name: string; slug: string; status: GymStatus } | null;
};

export function roleHome(role: UserRole): string {
  switch (role) {
    case "super_admin":
      return "/super-admin/dashboard";
    case "gym_admin":
      return "/admin/dashboard";
    case "trainer":
      return "/trainer/dashboard";
    case "member":
    default:
      return "/member/dashboard";
  }
}
