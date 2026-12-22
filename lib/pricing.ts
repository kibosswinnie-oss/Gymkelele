export type BillingCycle = "weekly" | "monthly" | "quarterly" | "annual";

export type PlanExample = {
  cycle: BillingCycle;
  name: string;
  priceKes: number;
  durationDays: number;
  benefits: string[];
  highlight?: boolean;
};

/**
 * Example plans used on the marketing site. Real plans are created per gym by
 * gym administrators and stored in `membership_plans`; these are illustrative.
 */
export const planExamples: PlanExample[] = [
  {
    cycle: "weekly",
    name: "Weekly Pass",
    priceKes: 1200,
    durationDays: 7,
    benefits: ["Full gym floor access", "2 group classes", "No joining fee"],
  },
  {
    cycle: "monthly",
    name: "Monthly Standard",
    priceKes: 3500,
    durationDays: 30,
    benefits: [
      "Unlimited gym floor access",
      "8 group classes",
      "1 trainer check-in",
      "Progress tracking",
    ],
    highlight: true,
  },
  {
    cycle: "quarterly",
    name: "Quarterly Pro",
    priceKes: 9500,
    durationDays: 90,
    benefits: [
      "Everything in Monthly",
      "Unlimited classes",
      "Personalised routine",
      "2 personal training sessions",
    ],
  },
  {
    cycle: "annual",
    name: "Annual Elite",
    priceKes: 34000,
    durationDays: 365,
    benefits: [
      "Everything in Quarterly",
      "Free guest passes",
      "Priority booking window",
      "Body composition reviews",
    ],
  },
];

export function formatKes(amount: number): string {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 0,
  }).format(amount);
}
