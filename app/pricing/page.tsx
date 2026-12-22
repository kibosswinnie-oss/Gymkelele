import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Info,
  Minus,
  ShieldCheck,
  Sparkles,
  Users,
  Wifi,
} from "lucide-react";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { Badge, Card, SectionHeading } from "@/components/ui/card";
import { buttonStyles } from "@/components/ui/button";
import { Reveal } from "@/components/marketing/motion";
import { mediaBlur } from "@/lib/media-blur";
import { formatKes, planExamples } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Example GYMFLOW membership plan structures in Kenyan Shillings and what gyms pay to run on the platform.",
};

const platformTiers = [
  {
    name: "Starter",
    priceKes: 0,
    blurb: "For a single branch finding its feet.",
    features: ["1 branch", "Up to 100 members", "Class booking", "Demo payments"],
  },
  {
    name: "Growth",
    priceKes: 4500,
    blurb: "For growing studios running a full timetable.",
    features: [
      "3 branches",
      "Up to 1,000 members",
      "Trainer workspaces",
      "Analytics + receipts",
    ],
    highlight: true,
    period: "per month",
  },
  {
    name: "Enterprise",
    priceKes: 12000,
    blurb: "For multi-branch operations and franchises.",
    features: [
      "Unlimited branches",
      "Unlimited members",
      "Priority support",
      "Custom reporting",
    ],
    period: "per month",
  },
];

export default function PricingPage() {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <SiteHeader />

      <main id="main" className="flex-1">
        {/* Hero */}
        <section className="relative isolate overflow-hidden border-b border-line">
          <Image
            src="/media/class-hiit.jpg"
            alt=""
            fill
            preload
            sizes="100vw"
            placeholder="blur"
            blurDataURL={mediaBlur.classHiit}
            className="hero-zoom -z-30 object-cover object-[50%_35%] opacity-70"
          />
          <div
            className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_top,rgba(10,12,10,0.55),rgba(10,12,10,0.96)_65%)]"
            aria-hidden
          />
          <div className="absolute inset-0 -z-20 bg-gradient-to-t from-canvas via-canvas/60 to-canvas/40" aria-hidden />

          <div className="shell relative flex flex-col items-center gap-6 py-24 text-center sm:py-28">
            <Reveal>
              <Badge tone="lime" className="border-lime/30 bg-lime/10 backdrop-blur-md">
                <Sparkles className="size-3.5" aria-hidden />
                Transparent pricing · KES
              </Badge>
            </Reveal>
            <Reveal delay={60}>
              <h1 className="max-w-3xl text-4xl font-semibold leading-[1.05] sm:text-5xl md:text-6xl">
                Plans for members.
                <br />
                <span className="text-gradient">Fair pricing for gyms.</span>
              </h1>
            </Reveal>
            <Reveal delay={120}>
              <p className="max-w-2xl text-[15.5px] leading-relaxed text-fg-muted sm:text-base">
                Member plans are created and priced by each gym in KES. The
                platform fee below is what a gym pays to run on GYMFLOW.
              </p>
            </Reveal>
            <Reveal delay={180}>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link href="/register" className={buttonStyles("primary", "lg", "btn-shine group")}>
                  Start free
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </Link>
                <Link href="/gyms" className={buttonStyles("secondary", "lg")}>
                  Explore gyms
                </Link>
              </div>
            </Reveal>
            <Reveal delay={240}>
              <div className="mt-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-fg-dim">
                <span className="flex items-center gap-1.5">
                  <CreditCard className="size-3.5 text-lime/70" aria-hidden />
                  M-Pesa payments
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="size-3.5 text-lime/70" aria-hidden />
                  No card required
                </span>
                <span className="flex items-center gap-1.5">
                  <Users className="size-3.5 text-lime/70" aria-hidden />
                  Unlimited trainers
                </span>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Member plan examples */}
        <section className="section border-b border-line/70">
          <div className="shell flex flex-col gap-12">
            <Reveal>
              <SectionHeading
                eyebrow="For members"
                title="Example member plans"
                description="Illustrative structures showing the four supported billing cycles. Actual prices, benefits and durations are set by each gym admin."
              />
            </Reveal>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {planExamples.map((plan, index) => (
                <Reveal key={plan.cycle} delay={index * 70} className="h-full">
                  <div
                    className={
                      plan.highlight
                        ? "relative flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-lime/35 bg-gradient-to-b from-lime/[0.1] to-surface p-6 shadow-[0_18px_50px_-40px_rgba(201,255,77,0.35)]"
                        : "relative flex h-full flex-col rounded-[var(--radius-card)] border border-line bg-surface p-6 transition-colors hover:border-lime/25"
                    }
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-dim">
                        {plan.cycle}
                      </p>
                      {plan.highlight ? (
                        <Badge tone="lime" className="text-[10px]">
                          Most popular
                        </Badge>
                      ) : null}
                    </div>
                    <p className="mt-5 text-[2rem] font-semibold leading-none tracking-tight">
                      {formatKes(plan.priceKes)}
                    </p>
                    <p className="mt-2 text-xs text-fg-dim">
                      valid for {plan.durationDays} days
                    </p>
                    <p className="mt-4 text-sm font-medium text-fg">{plan.name}</p>
                    <ul className="mt-3 flex flex-1 flex-col gap-2 text-[13px] leading-relaxed text-fg-muted">
                      {plan.benefits.map((benefit) => (
                        <li key={benefit} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-lime" aria-hidden />
                          {benefit}
                        </li>
                      ))}
                    </ul>
                    <Link
                      href="/gyms"
                      className={buttonStyles(
                        plan.highlight ? "primary" : "secondary",
                        "sm",
                        "mt-6 w-full",
                      )}
                    >
                      Choose this plan
                    </Link>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal>
              <div className="flex items-start gap-3 rounded-xl border border-info/25 bg-info/[0.06] p-5 text-[13.5px] leading-relaxed text-fg-muted">
                <Info className="mt-0.5 size-4 shrink-0 text-info" aria-hidden />
                <p>
                  Subscriptions are only activated after the server verifies a
                  successful payment. In development the payment provider is a{" "}
                  <strong className="text-fg">DEMO simulator</strong>; no real
                  M-Pesa money moves.
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Platform pricing */}
        <section className="section border-b border-line/70">
          <div className="shell flex flex-col gap-12">
            <Reveal>
              <SectionHeading
                eyebrow="For gym owners"
                title="What gyms pay GYMFLOW"
                description="Introductory platform tiers. Billing for these tiers is not yet implemented; they describe the intended commercial model."
              />
            </Reveal>

            <div className="grid items-start gap-4 md:grid-cols-3">
              {platformTiers.map((tier, index) => (
                <Reveal key={tier.name} delay={index * 80} className="h-full">
                  <div
                    className={
                      tier.highlight
                        ? "relative flex h-full flex-col overflow-hidden rounded-[calc(var(--radius-card)+0.25rem)] border border-lime/35 bg-gradient-to-b from-lime/[0.1] to-surface p-7 shadow-[0_24px_60px_-50px_rgba(201,255,77,0.4)] md:-mt-4 md:pb-9"
                        : "relative flex h-full flex-col rounded-[calc(var(--radius-card)+0.25rem)] border border-line bg-surface p-7 transition-colors hover:border-lime/25"
                    }
                  >
                    {tier.highlight ? (
                      <span className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-lime to-transparent" aria-hidden />
                    ) : null}
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-semibold">{tier.name}</h3>
                      {tier.highlight ? <Badge tone="lime">Recommended</Badge> : null}
                    </div>
                    <p className="mt-5 text-[2.15rem] font-semibold leading-none tracking-tight">
                      {tier.priceKes === 0 ? "Free" : formatKes(tier.priceKes)}
                      {tier.priceKes > 0 ? (
                        <span className="ml-1.5 text-[13px] font-normal tracking-normal text-fg-dim">
                          {tier.period}
                        </span>
                      ) : null}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-fg-muted">
                      {tier.blurb}
                    </p>
                    <ul className="mt-6 flex flex-1 flex-col gap-2.5 text-[13.5px] text-fg-muted">
                      {tier.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-lime" aria-hidden />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <Link
                      href="/register"
                      className={buttonStyles(
                        tier.highlight ? "primary" : "secondary",
                        "md",
                        "mt-7 w-full",
                      )}
                    >
                      Get started
                    </Link>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal>
              <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
                {[
                  { icon: Wifi, title: "Works on any phone", body: "Members and trainers use the browser — no app install." },
                  { icon: ShieldCheck, title: "No hidden fees", body: "One platform fee. Member payments go straight to the gym." },
                  { icon: Minus, title: "Cancel anytime", body: "No annual lock-in on monthly tiers." },
                ].map((item) => (
                  <div key={item.title} className="bg-surface/90 p-5">
                    <item.icon className="size-4 text-lime" aria-hidden />
                    <p className="mt-2.5 text-[13.5px] font-medium">{item.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-fg-muted">{item.body}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* CTA */}
        <section className="section">
          <div className="shell">
            <Reveal>
              <Card className="flex flex-col items-center gap-5 border-lime/20 bg-gradient-to-b from-lime/[0.07] to-surface px-6 py-12 text-center">
                <h2 className="max-w-xl text-2xl font-semibold sm:text-3xl">
                  Not sure which tier fits your gym?
                </h2>
                <p className="max-w-lg text-sm leading-relaxed text-fg-muted">
                  Start on Starter and move up when your timetable grows. We can
                  help you map your current plans and classes first.
                </p>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <a href="mailto:hello@gymflow.co.ke" className={buttonStyles("primary", "md")}>
                    Talk to us
                  </a>
                  <Link href="/register" className={buttonStyles("secondary", "md")}>
                    Create a workspace
                  </Link>
                </div>
              </Card>
            </Reveal>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
