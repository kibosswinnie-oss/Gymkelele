export type UserRole = "super_admin" | "gym_admin" | "trainer" | "member";

export type ApiUser = {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  avatarUrl: string | null;
  role: UserRole;
};

export type GymSummary = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  address: string | null;
  city: string | null;
  county: string | null;
  phone: string | null;
  email: string | null;
  coverUrl: string | null;
  logoUrl: string | null;
  amenities: string[];
  status: "pending" | "active" | "suspended";
  plans?: { id: string; name: string; priceKes: number; durationDays: number }[];
};

export type Plan = {
  id: string;
  name: string;
  description: string | null;
  priceKes: number;
  durationDays: number;
  benefits: string[];
  isActive?: boolean;
};

export type SessionItem = {
  id: string;
  name: string;
  category: string;
  description: string | null;
  startsAt: string;
  endsAt: string;
  capacity: number;
  difficulty: string;
  room: string | null;
  status: string;
  trainer: { id: string; fullName: string } | null;
  booked: number;
  spotsLeft: number;
  isFull: boolean;
  myBookingId: string | null;
};

export type BookingItem = {
  id: string;
  status: "confirmed" | "cancelled" | "attended" | "no_show";
  bookedAt: string;
  session: {
    id: string;
    name: string;
    category: string;
    startsAt: string;
    endsAt: string;
    room: string | null;
    gym: { id: string; name: string; slug: string };
  };
};

export type PaymentItem = {
  id: string;
  amountKes: number;
  currency?: string;
  status: "pending" | "successful" | "failed" | "cancelled" | "refunded";
  provider?: "demo" | "mpesa";
  isDemo: boolean;
  phone?: string | null;
  mpesaReceipt: string | null;
  providerReference?: string | null;
  failureReason?: string | null;
  createdAt: string;
  gym?: { id: string; name: string; slug: string };
  plan: { id?: string; name: string } | null;
};

export type SubscriptionItem = {
  id: string;
  status: string;
  startsOn: string;
  endsOn: string;
  plan: { id: string; name: string; priceKes: number; durationDays: number };
  gym: { id: string; name: string; slug: string };
};

export type GymMembershipInfo = {
  role: string;
  status: string;
  gym: { id: string; name: string; slug: string; status?: string };
};

export type DashboardData = {
  upcomingBookings: {
    id: string;
    session: {
      id: string;
      name: string;
      category: string;
      startsAt: string;
      endsAt: string;
      room: string | null;
      gym: { name: string; slug: string };
    };
  }[];
  subscriptions: SubscriptionItem[];
  recentPayments: {
    id: string;
    amountKes: number;
    status: string;
    isDemo: boolean;
    createdAt: string;
    plan: { name: string } | null;
  }[];
  progress: {
    recordedOn: string;
    weightKg: string | number | null;
    bodyFatPct: string | number | null;
    restingHr: number | null;
  }[];
  gyms: { role: string; gym: { id: string; name: string; slug: string; city: string | null } }[];
  totals: { upcoming: number; activeMemberships: number };
};

export function roleHome(role: UserRole): string {
  switch (role) {
    case "super_admin":
      return "/super-admin/dashboard";
    case "gym_admin":
      return "/admin/dashboard";
    case "trainer":
      return "/trainer/dashboard";
    default:
      return "/member/dashboard";
  }
}
