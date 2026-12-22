export const site = {
  name: "GYMFLOW",
  tagline: "Your Gym. Your Schedule. Your Progress.",
  description:
    "Multi-tenant gym management and class booking for Kenyan gyms — memberships, trainers, sessions and M-Pesa payments.",
  currency: "KES",
  timezone: "Africa/Nairobi",
  country: "Kenya",
  supportEmail: "hello@gymflow.co.ke",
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

/** Social profiles stay empty until a real handle exists. */
export const socialLinks: NavItem[] = [];
