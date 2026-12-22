export const site = {
  name: "GYMFLOW",
  tagline: "Your Gym. Your Schedule. Your Progress.",
  description:
    "Multi-tenant gym management and class booking for Kenyan gyms — memberships, trainers, sessions and M-Pesa payments.",
  currency: "KES",
  timezone: "Africa/Nairobi",
  country: "Kenya",
  supportEmail: "hello@gymflow.co.ke",
  /** Static on purpose: reading the clock during prerender is not allowed
   *  under Cache Components. Bump this on the first deploy of each year. */
  copyrightYear: 2026,
} as const;

export type NavItem = { href: string; label: string };

/** Primary marketing navigation, in display order. */
export const navLinks: NavItem[] = [
  { href: "/#features", label: "Platform" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#payments", label: "M-Pesa" },
  { href: "/gyms", label: "Gyms" },
  { href: "/pricing", label: "Pricing" },
];

/**
 * Legacy all-in-one navigation used by the footer. Auth routes (/login,
 * /register) are listed separately there so they never mix with product links.
 */
export const publicNav: NavItem[] = [
  { href: "/", label: "Home" },
  ...navLinks,
];

/**
 * Social profiles. Empty until a real handle exists — the footer renders only
 * the entries listed here, so no placeholder links go live by accident.
 */
export const socialLinks: NavItem[] = [];

export const roleHome = {
  super_admin: "/super-admin/dashboard",
  gym_admin: "/admin/dashboard",
  trainer: "/trainer/dashboard",
  member: "/member/dashboard",
} as const;
