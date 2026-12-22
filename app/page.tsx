import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  Clock,
  CreditCard,
  Dumbbell,
  LineChart,
  ListChecks,
  MapPin,
  ScanLine,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { Badge, Card, SectionHeading } from "@/components/ui/card";
import { buttonStyles } from "@/components/ui/button";
import { Counter, Reveal } from "@/components/marketing/motion";
import {
  AnalyticsPanel,
  HeroDashboard,
  MpesaCheckout,
} from "@/components/marketing/product-ui";
import { mediaBlur } from "@/lib/media-blur";
import { fallbackGymImage, gymImage } from "@/lib/gym-media";
import { formatKes, planExamples } from "@/lib/pricing";
import { demoGyms, sampleTestimonials } from "@/lib/demo-content";

export const metadata: Metadata = {
  title: "GYMFLOW — Gym management for Kenyan gyms",
  description:
    "Memberships, class bookings, trainers, attendance and M-Pesa payments in one workspace built for Kenyan gyms. Prices in KES.",
};

const steps = [
  {
    title: "Create your gym workspace",
    body: "Register your gym, add branches and operating hours. Every record is scoped to your gym from the first row.",
    icon: Building2,
  },
  {
    title: "Publish plans and sessions",
    body: "Set membership pricing in KES, then schedule classes with trainers, capacity and difficulty levels.",
    icon: CalendarCheck,
  },
  {
    title: "Members book and pay",
    body: "Members join, choose a plan, pay by M-Pesa and book sessions. Capacity is enforced in the database, not the browser.",
    icon: Smartphone,
  },
  {
    title: "Track attendance and revenue",
    body: "Check members in, monitor attendance trends and see active memberships and revenue in one dashboard.",
    icon: LineChart,
  },
];

const features = [
  {
    icon: CalendarCheck,
    title: "Booking engine",
    body: "Atomic capacity checks, duplicate-booking prevention and scheduling-conflict detection — enforced by a Postgres function, not client-side guards.",
    span: "lg:col-span-7",
    highlight: true,
  },
  {
    icon: CreditCard,
    title: "M-Pesa ready payments",
    body: "A provider-independent payment service with a working DEMO simulator today and a Daraja STK Push adapter for verified credentials.",
    span: "lg:col-span-5",
  },
  {
    icon: Users,
    title: "Multi-tenant by design",
    body: "Row Level Security, gym-scoped foreign keys and role checks so one gym can never read another gym's members or revenue.",
    span: "lg:col-span-4",
  },
  {
    icon: ListChecks,
    title: "Memberships that renew",
    body: "Weekly, monthly, quarterly and annual plans with activated-on-payment subscriptions, expiry tracking and renewal history.",
    span: "lg:col-span-4",
  },
  {
    icon: ScanLine,
    title: "Front-desk check-in",
    body: "Members show a personal QR pass; staff scan to record attendance against the booked session with duplicate check-in blocked.",
    span: "lg:col-span-4",
  },
];

const g = {
  foundations: [
    { icon: Smartphone, label: "M-Pesa STK Push", note: "Daraja adapter ready" },
    { icon: CreditCard, label: "Prices in KES", note: "No currency conversion" },
    { icon: ScanLine, label: "QR check-in", note: "Duplicate-safe attendance" },
    { icon: ShieldCheck, label: "Row Level Security", note: "Tenant isolation in Postgres" },
    { icon: Users, label: "Four workspaces", note: "Member · trainer · admin · super" },
    { icon: Clock, label: "Africa/Nairobi", note: "Timezone-native scheduling" },
  ],
};

const testimonials = sampleTestimonials;

const faqs = [
  {
    question: "Is M-Pesa live on GYMFLOW?",
    answer:
      "The platform ships with a DEMO payment simulator so the whole flow can be tested without moving money. Every demo transaction is labelled DEMO. Real Safaricom Daraja STK Push runs once a verified Daraja account is connected — memberships then activate only after the server confirms the callback.",
  },
  {
    question: "How much does GYMFLOW cost?",
    answer:
      "Member plans are created and priced by each gym in KES. The platform has a free Starter tier, a Growth tier for growing studios and an Enterprise tier for multi-branch operations. See the pricing page for the current tier structure.",
  },
  {
    question: "Can members book classes and pay without calling the gym?",
    answer:
      "Yes. Members get their own workspace to browse sessions, book or join a waitlist, pay by M-Pesa, see upcoming classes and review their payment history. Capacity is enforced atomically, so two members can never take the last spot.",
  },
  {
    question: "What stops one gym from seeing another gym's data?",
    answer:
      "Every table is gym-scoped and protected by Postgres Row Level Security policies. Server actions re-check the caller's role and gym membership before writing. Hiding a menu item is never the only defence.",
  },
  {
    question: "Do trainers need their own login?",
    answer:
      "Yes. Trainers see only their assigned sessions, the member roster for each class, and the attendance tools for those sessions. Gym admins manage members, plans, trainers, payments and analytics.",
  },
  {
    question: "Can I try GYMFLOW before committing?",
    answer:
      "You can register a gym workspace and explore the member, trainer and admin flows with demo payment mode. No real M-Pesa money moves until live Daraja credentials are connected.",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <SiteHeader />

      <main id="main">
        {/* ---------------------------------------------------------- Hero */}
        <section className="relative isolate overflow-hidden">
          <div className="absolute inset-0 -z-30">
            <Image
              src="/media/hero-gym.jpg"
              alt=""
              fill
              preload
              sizes="100vw"
              placeholder="blur"
              blurDataURL={mediaBlur.heroGym}
              className="hero-zoom object-cover object-[58%_center] brightness-110"
            />
          </div>
          {/* Readability overlays — dark on the copy side, open on the gym side */}
          <div
            className="absolute inset-0 -z-20 bg-[linear-gradient(100deg,rgba(10,12,10,0.95)_0%,rgba(10,12,10,0.84)_30%,rgba(10,12,10,0.3)_58%,rgba(10,12,10,0.18)_100%)]"
            aria-hidden
          />
          <div
            className="absolute inset-0 -z-20 bg-gradient-to-t from-canvas via-transparent to-canvas/55"
            aria-hidden
          />
          <div className="grid-noise pointer-events-none absolute inset-0 -z-10 opacity-60" aria-hidden />

          <div className="shell relative grid gap-14 pb-28 pt-32 sm:pt-36 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-10 lg:pb-32 lg:pt-40">
            <div className="animate-rise flex flex-col items-start gap-7">
              <Badge
                tone="lime"
                className="border-lime/30 bg-lime/10 px-3 py-1.5 backdrop-blur-md"
              >
                <Sparkles className="size-3.5" aria-hidden />
                Built for Kenyan gyms
              </Badge>

              <h1 className="max-w-[15ch] text-[2.65rem] font-semibold leading-[0.98] tracking-[-0.035em] sm:text-6xl lg:text-[3.4rem] xl:text-[4rem] 2xl:text-[4.5rem]">
                Run your gym.
                <br />
                <span className="text-gradient">Fill every class.</span>
              </h1>

              <p className="max-w-xl text-[17px] leading-relaxed text-fg-muted sm:text-lg">
                Memberships, class bookings, trainers, attendance and M-Pesa
                payments in one workspace built for Kenyan gyms — not a
                spreadsheet with a login.
              </p>

              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
                <Link
                  href="/register"
                  className={buttonStyles("primary", "lg", "btn-shine group gap-2")}
                >
                  Start free
                  <ArrowRight
                    className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Link>
                <Link
                  href="/gyms"
                  className={buttonStyles("secondary", "lg", "group")}
                >
                  Explore gyms
                  <ArrowUpRight
                    className="size-4 text-fg-dim transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-lime"
                    aria-hidden
                  />
                </Link>
              </div>

              <p className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-fg-dim">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5 text-lime/70" aria-hidden />
                  Free Starter tier
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5 text-lime/70" aria-hidden />
                  No card required
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5 text-lime/70" aria-hidden />
                  M-Pesa ready
                </span>
              </p>
            </div>

            <div className="animate-rise-slow relative lg:pl-6" style={{ animationDelay: "120ms" }}>
              <HeroDashboard />
            </div>
          </div>

          <div className="h-px w-full bg-gradient-to-r from-transparent via-lime/25 to-transparent" aria-hidden />
        </section>

        {/* ------------------------------------------------- Trust strip */}
        <section
          aria-label="Platform foundations"
          className="relative border-b border-line/70 bg-canvas/60"
        >
          <div className="shell py-10">
            <p className="text-center text-[11px] font-medium uppercase tracking-[0.24em] text-fg-dim">
              Built on the rails Kenyan gyms already use
            </p>
            <ul className="mt-7 grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
              {g.foundations.map((item) => (
                <li key={item.label} className="flex items-center gap-2.5">
                  <item.icon className="size-4 shrink-0 text-lime/80" aria-hidden />
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-fg/90">
                      {item.label}
                    </p>
                    <p className="text-[10.5px] leading-snug text-fg-dim">
                      {item.note}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ------------------------------------------------------- Stats */}
        <section className="relative overflow-hidden border-b border-line/70">
          <div
            className="pointer-events-none absolute left-1/2 top-0 h-64 w-[70rem] -translate-x-1/2 rounded-[100%] bg-lime/[0.05] blur-3xl"
            aria-hidden
          />
          <div className="shell section-tight grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <Reveal>
              <SectionHeading
                eyebrow="Why GYMFLOW"
                title="One operating system for the whole gym"
                description="Front desk, floor, studio and back office share one data model. No double entry, no WhatsApp registers, no end-of-month guesswork."
              />
            </Reveal>
            <Reveal delay={120}>
              <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line">
                {[
                  { value: 4, suffix: "", label: "Role-based workspaces", hint: "Member, trainer, admin, super admin" },
                  { value: 4, suffix: "", label: "Billing cycles", hint: "Weekly to annual" },
                  { value: 100, suffix: "%", label: "Gym-isolated data", hint: "Postgres Row Level Security" },
                  { value: 24, suffix: "/7", label: "Member self-service", hint: "Book, pay, cancel anytime", fixed: true },
                ].map((stat) => (
                  <div key={stat.label} className="bg-surface/90 p-5 sm:p-6">
                    <dd className="text-3xl font-semibold tracking-tight text-fg">
                      {stat.fixed ? (
                        `${stat.value}${stat.suffix}`
                      ) : (
                        <Counter value={stat.value} suffix={stat.suffix} />
                      )}
                    </dd>
                    <dt className="mt-2 text-[13px] font-medium text-fg">
                      {stat.label}
                    </dt>
                    <p className="mt-1 text-[11px] leading-snug text-fg-dim">
                      {stat.hint}
                    </p>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </section>

        {/* ---------------------------------------------------- Features */}
        <section id="features" className="section border-b border-line/70">
          <div className="shell flex flex-col gap-12">
            <Reveal>
              <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <SectionHeading
                  eyebrow="The platform"
                  title="Everything a gym needs. Nothing it doesn't."
                  description="Purpose-built modules for bookings, memberships, trainers, payments and attendance — wired to one clean data model."
                />
                <Link
                  href="/pricing"
                  className={buttonStyles("secondary", "md", "group shrink-0")}
                >
                  Compare plans
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Link>
              </div>
            </Reveal>

            <div className="grid gap-4 lg:grid-cols-12">
              {features.map((feature, index) => (
                <Reveal
                  key={feature.title}
                  delay={index * 70}
                  className={feature.span}
                >
                  <Card
                    className={feature.highlight
                      ? "card-hover hairline-top h-full overflow-hidden border-lime/20 bg-gradient-to-b from-lime/[0.07] to-surface p-6 md:p-7"
                      : "card-hover h-full p-6"}
                  >
                    <span className="grid size-10 place-items-center rounded-xl border border-lime/20 bg-lime/10 text-lime">
                      <feature.icon className="size-5" aria-hidden />
                    </span>
                    <h3 className="mt-5 text-base font-semibold">{feature.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                      {feature.body}
                    </p>

                    {feature.title === "M-Pesa ready payments" ? (
                      <div className="mt-6 rounded-xl border border-white/8 bg-black/25 p-3.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-fg-dim">Monthly Standard</span>
                          <span className="inline-flex items-center gap-1 text-lime">
                            <CheckCircle2 className="size-3" aria-hidden />
                            Paid
                          </span>
                        </div>
                        <div className="mt-2 flex items-end justify-between gap-3">
                          <span className="text-lg font-semibold tabular-nums">
                            KES 3,500
                          </span>
                          <span className="rounded border border-warn/25 bg-warn/10 px-1.5 py-0.5 text-[9px] font-medium text-warn">
                            DEMO
                          </span>
                        </div>
                        <p className="mt-2 text-[10px] text-fg-dim">
                          Activated after server confirmation
                        </p>
                      </div>
                    ) : null}

                    {feature.highlight ? (
                      <div className="mt-6 flex flex-wrap items-center gap-2">
                        {[
                          "Atomic capacity check",
                          "No double booking",
                          "Trainer conflict detection",
                          "Waitlists",
                        ].map((chip) => (
                          <span
                            key={chip}
                            className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-fg-muted"
                          >
                            {chip}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </Card>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------ How it works */}
        <section
          id="how-it-works"
          className="section relative overflow-hidden border-b border-line/70"
        >
          <div className="grid-lines pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_75%)]" aria-hidden />
          <div className="shell relative flex flex-col gap-14">
            <Reveal>
              <SectionHeading
                eyebrow="How GYMFLOW works"
                title="From a paper register to a real operating system"
                description="Four steps take a gym from WhatsApp groups and notebooks to a tenant-isolated workspace with live bookings and payment records."
                align="center"
                className="mx-auto items-center text-center"
              />
            </Reveal>

            <ol className="relative grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div
                className="absolute left-6 right-6 top-[3.25rem] hidden h-px bg-gradient-to-r from-lime/10 via-lime/35 to-lime/10 lg:block"
                aria-hidden
              />
              {steps.map((step, index) => (
                <li key={step.title} className="relative">
                  <Reveal delay={index * 90} className="h-full">
                    <div className="group h-full rounded-[var(--radius-card)] border border-line bg-surface/80 p-6 backdrop-blur-sm transition-colors duration-300 hover:border-lime/25 hover:bg-surface">
                      <div className="flex items-center justify-between">
                        <span className="relative z-10 grid size-11 place-items-center rounded-xl border border-lime/25 bg-canvas text-lime shadow-[0_0_30px_-10px_rgba(201,255,77,0.55)]">
                          <step.icon className="size-5" aria-hidden />
                        </span>
                        <span className="font-mono text-[11px] tracking-[0.2em] text-fg-dim">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <h3 className="mt-6 text-[15px] font-semibold">{step.title}</h3>
                      <p className="mt-2 text-[13.5px] leading-relaxed text-fg-muted">
                        {step.body}
                      </p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ------------------------------------------- Dashboard showcase */}
        <section className="section border-b border-line/70">
          <div className="shell grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-16">
            <Reveal direction="left" className="flex flex-col gap-6">
              <SectionHeading
                eyebrow="Dashboard showcase"
                title="Numbers you can defend in a board meeting"
                description="Revenue, active memberships, class fill rate and attendance trends are computed from live records — the same rows your staff just wrote."
              />
              <ul className="flex flex-col gap-3.5 text-sm text-fg-muted">
                {[
                  ["Revenue that reconciles", "Every shilling links to a member and a payment reference."],
                  ["Class fill, not guesswork", "See which sessions sell out and which need a new time slot."],
                  ["Retention signals", "Spot lapsed memberships before the member walks."],
                ].map(([title, body]) => (
                  <li key={title} className="flex items-start gap-3">
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md bg-lime/10 text-lime">
                      <CheckCircle2 className="size-3.5" aria-hidden />
                    </span>
                    <span>
                      <strong className="font-medium text-fg">{title}.</strong>{" "}
                      {body}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Badge tone="neutral">
                  <LineChart className="size-3" aria-hidden />
                  Illustrative preview
                </Badge>
                <span className="text-xs text-fg-dim">
                  Demo figures, real product layout
                </span>
              </div>
            </Reveal>

            <Reveal direction="right" delay={100}>
              <AnalyticsPanel />
            </Reveal>
          </div>
        </section>

        {/* -------------------------------------------- Gym discovery */}
        <section className="section border-b border-line/70">
          <div className="shell flex flex-col gap-12">
            <Reveal>
              <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <SectionHeading
                  eyebrow="Gym discovery"
                  title="Gyms building their business on GYMFLOW"
                  description="A directory of Kenyan gyms and studios — locations, specialities and starting membership prices in KES."
                />
                <Link
                  href="/gyms"
                  className={buttonStyles("secondary", "md", "group shrink-0")}
                >
                  Browse the directory
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Link>
              </div>
            </Reveal>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {demoGyms.map((gym, index) => {
                const image = gymImage[gym.slug] ?? fallbackGymImage;
                return (
                  <Reveal key={gym.slug} delay={index * 70}>
                    <article className="group relative h-full overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface transition-all duration-500 hover:-translate-y-1 hover:border-lime/30">
                      <div className="relative aspect-[16/11] overflow-hidden">
                        <Image
                          src={image.src}
                          alt={image.alt}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          placeholder="blur"
                          blurDataURL={image.blur}
                          className="object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/20 to-transparent" aria-hidden />
                        <div className="absolute left-3 top-3">
                          <span className="rounded-full border border-white/15 bg-canvas/70 px-2.5 py-1 text-[10px] font-medium text-fg-muted backdrop-blur-md">
                            {gym.city}
                          </span>
                        </div>
                        <div className="absolute bottom-3 right-3">
                          <span className="rounded-full border border-lime/25 bg-canvas/80 px-2.5 py-1 text-[10px] font-semibold text-lime backdrop-blur-md">
                            From {formatKes(gym.fromPriceKes)}
                          </span>
                        </div>
                      </div>

                      <div className="relative -mt-2 p-5">
                        <h3 className="text-[15px] font-semibold leading-snug">
                          {gym.name}
                        </h3>
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-fg-dim">
                          <MapPin className="size-3" aria-hidden />
                          {gym.area}, {gym.city}
                        </p>
                        <p className="mt-3 line-clamp-2 text-[13px] leading-relaxed text-fg-muted">
                          {gym.summary}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {gym.specialities.slice(0, 2).map((speciality) => (
                            <span
                              key={speciality}
                              className="rounded-full border border-line-strong bg-surface-2 px-2 py-0.5 text-[10.5px] text-fg-muted"
                            >
                              {speciality}
                            </span>
                          ))}
                        </div>
                        <Link
                          href="/pricing"
                          className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs font-medium text-fg-muted transition-colors group-hover:text-lime"
                        >
                          View plans
                          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                        </Link>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>

            <p className="flex items-start gap-2 text-xs leading-relaxed text-fg-dim">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              Sample directory: listings are illustrative until the public gym
              directory is wired to live records.
            </p>
          </div>
        </section>

        {/* ------------------------------------- Trainers & class management */}
        <section className="section border-b border-line/70">
          <div className="shell grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
            <Reveal direction="left" className="order-2 lg:order-1">
              <div className="relative overflow-hidden rounded-[calc(var(--radius-card)+0.5rem)] border border-line">
                <div className="relative aspect-[4/3]">
                  <Image
                    src="/media/trainer-coaching.jpg"
                    alt="Personal trainer coaching a member on the gym floor"
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    placeholder="blur"
                    blurDataURL={mediaBlur.trainerCoaching}
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-canvas/90 via-transparent to-transparent" aria-hidden />
                </div>

                <div className="absolute bottom-4 left-4 right-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div className="rounded-xl border border-white/12 bg-canvas/75 px-4 py-3 backdrop-blur-md">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-fg-dim">
                      Session roster
                    </p>
                    <p className="mt-0.5 text-sm font-semibold">
                      Strength Foundations · 07:15
                    </p>
                    <p className="mt-1 text-[11px] text-fg-muted">
                      12 booked · 0 spots left
                    </p>
                  </div>
                  <span className="w-fit rounded-full border border-lime/30 bg-lime/12 px-3 py-1.5 text-[11px] font-semibold text-lime backdrop-blur-md">
                    Checked in · Kevin M.
                  </span>
                </div>
              </div>
            </Reveal>

            <Reveal direction="right" delay={80} className="order-1 flex flex-col gap-6 lg:order-2">
              <SectionHeading
                eyebrow="Trainers & classes"
                title="Your trainers get a workspace, not a WhatsApp thread"
                description="Assign sessions, publish capacity and let trainers run the room from their phone."
              />
              <ul className="grid gap-3 sm:grid-cols-2">
                {[
                  { icon: CalendarCheck, title: "Their own schedule", body: "Only assigned classes, with roster and waitlist." },
                  { icon: ScanLine, title: "Attendance in seconds", body: "Scan a QR pass or tick the roster at the door." },
                  { icon: ListChecks, title: "Routines per member", body: "Progress notes live with the member record." },
                  { icon: Users, title: "Roster clarity", body: "See who is booked before the class starts." },
                ].map((item) => (
                  <li
                    key={item.title}
                    className="rounded-xl border border-line bg-surface/70 p-4 transition-colors hover:border-lime/25"
                  >
                    <item.icon className="size-4 text-lime" aria-hidden />
                    <p className="mt-2.5 text-[13.5px] font-medium">{item.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-fg-muted">
                      {item.body}
                    </p>
                  </li>
                ))}
              </ul>
              <Link
                href="/register"
                className="group inline-flex w-fit items-center gap-1.5 text-sm font-medium text-lime"
              >
                Set up your trainer team
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </Link>
            </Reveal>
          </div>
        </section>

        {/* ---------------------------------------------------- M-Pesa */}
        <section
          id="payments"
          className="section relative overflow-hidden border-b border-line/70"
        >
          <div
            className="pointer-events-none absolute -right-20 top-1/2 h-[32rem] w-[32rem] -translate-y-1/2 rounded-full bg-lime/[0.07] blur-3xl"
            aria-hidden
          />
          <div className="shell grid gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <Reveal className="flex flex-col gap-6">
              <Badge tone="info" className="w-fit">
                <ShieldCheck className="size-3.5" aria-hidden />
                Server-verified payments
              </Badge>
              <h2 className="max-w-xl text-3xl font-semibold leading-[1.08] sm:text-4xl md:text-[42px]">
                M-Pesa, without the guesswork
              </h2>
              <p className="max-w-xl text-[15.5px] leading-relaxed text-fg-muted">
                Members pay the way they already pay for everything else. The
                membership activates only after the server confirms a successful
                payment — duplicate callbacks are idempotent, and every
                transaction keeps its reference, amount, phone number and
                timestamp.
              </p>
              <ul className="flex flex-col gap-3 text-sm text-fg-muted">
                {[
                  "Provider-independent payment service — demo now, Daraja adapter ready",
                  "Idempotent server confirmation means no double activation",
                  "Receipts and full payment history for every member",
                  "No PINs or card credentials are ever stored",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-lime" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface-2 px-3 py-1.5 text-xs text-fg-muted">
                  <Zap className="size-3.5 text-lime" aria-hidden />
                  STK Push
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface-2 px-3 py-1.5 text-xs text-fg-muted">
                  <CreditCard className="size-3.5 text-lime" aria-hidden />
                  KES native
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-warn/25 bg-warn/10 px-3 py-1.5 text-xs text-warn">
                  DEMO mode until Daraja is connected
                </span>
              </div>
            </Reveal>

            <Reveal direction="right" delay={100}>
              <MpesaCheckout />
            </Reveal>
          </div>
        </section>

        {/* ---------------------------------------------- Pricing teaser */}
        <section className="section border-b border-line/70">
          <div className="shell flex flex-col gap-12">
            <Reveal>
              <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <SectionHeading
                  eyebrow="Membership plans"
                  title="Pricing that fits how people train"
                  description="Example plan structures across all four billing cycles. Gym admins create and price their own plans — the platform does the rest."
                />
                <Link
                  href="/pricing"
                  className={buttonStyles("secondary", "md", "group shrink-0")}
                >
                  See full pricing
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Link>
              </div>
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
                    {plan.highlight ? (
                      <span
                        className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-lime to-transparent"
                        aria-hidden
                      />
                    ) : null}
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
                      per {plan.cycle} · {plan.durationDays} days
                    </p>
                    <p className="mt-4 text-sm font-medium text-fg">{plan.name}</p>
                    <ul className="mt-3 flex flex-1 flex-col gap-2 text-[13px] leading-relaxed text-fg-muted">
                      {plan.benefits.slice(0, 3).map((benefit) => (
                        <li key={benefit} className="flex items-start gap-2">
                          <CheckCircle2
                            className="mt-0.5 size-3.5 shrink-0 text-lime"
                            aria-hidden
                          />
                          {benefit}
                        </li>
                      ))}
                    </ul>
                    <Link
                      href="/pricing"
                      className={buttonStyles(
                        plan.highlight ? "primary" : "secondary",
                        "sm",
                        "mt-6 w-full",
                      )}
                    >
                      Choose plan
                    </Link>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------ Testimonials */}
        <section className="section border-b border-line/70">
          <div className="shell flex flex-col gap-12">
            <Reveal>
              <SectionHeading
                eyebrow="Social proof"
                title="What gym teams say"
                description="Quotes below are clearly labelled placeholder examples for design review. They are not real customer statements and must be replaced with signed testimonials before launch."
              />
            </Reveal>
            <div className="grid gap-4 md:grid-cols-3">
              {testimonials.map((item, index) => (
                <Reveal key={item.quote} delay={index * 80} className="h-full">
                  <figure className="flex h-full flex-col justify-between gap-6 rounded-[var(--radius-card)] border border-line bg-gradient-to-b from-surface-2/60 to-surface p-6">
                    <div>
                      <span className="font-mono text-2xl leading-none text-lime/60" aria-hidden>
                        &ldquo;
                      </span>
                      <blockquote className="mt-2 text-pretty text-[14.5px] leading-relaxed text-fg/90">
                        {item.quote}
                      </blockquote>
                    </div>
                    <figcaption className="flex items-center gap-3 border-t border-line pt-4">
                      <span className="grid size-9 place-items-center rounded-full border border-line-strong bg-surface-3 text-[11px] font-semibold text-fg-muted">
                        {item.role.charAt(0)}
                      </span>
                      <div>
                        <p className="text-[13px] font-medium text-fg-muted">
                          {item.role}
                        </p>
                        <p className="mt-0.5 text-[10.5px] uppercase tracking-[0.14em] text-fg-dim">
                          {item.label}
                        </p>
                      </div>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* --------------------------------------------------------- FAQ */}
        <section className="section border-b border-line/70">
          <div className="shell grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <Reveal>
              <SectionHeading
                eyebrow="FAQ"
                title="Straight answers"
                description="If something is not covered here, email us and a human replies."
              />
              <a
                href="mailto:hello@gymflow.co.ke"
                className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-lime hover:text-lime-glow"
              >
                hello@gymflow.co.ke
                <ArrowUpRight className="size-4" aria-hidden />
              </a>
            </Reveal>

            <Reveal delay={100}>
              <div className="divide-y divide-line overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface/60">
                {faqs.map((faq) => (
                  <details key={faq.question} className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4.5 text-[14.5px] font-medium transition-colors hover:bg-white/[0.025] [&::-webkit-details-marker]:hidden">
                      {faq.question}
                      <span className="grid size-7 shrink-0 place-items-center rounded-full border border-line-strong text-fg-muted transition-all duration-300 group-open:rotate-180 group-open:border-lime/40 group-open:text-lime">
                        <ChevronDown className="size-4" aria-hidden />
                      </span>
                    </summary>
                    <p className="px-5 pb-5 pr-14 text-[13.5px] leading-relaxed text-fg-muted">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------------------------------------------------- Final CTA */}
        <section className="section">
          <div className="shell">
            <Reveal>
              <div className="relative isolate overflow-hidden rounded-[calc(var(--radius-card)+0.75rem)] border border-white/10 px-6 py-16 text-center sm:px-12 md:py-20">
                <Image
                  src="/media/studio-yoga.jpg"
                  alt=""
                  fill
                  sizes="(max-width: 1280px) 100vw, 1200px"
                  placeholder="blur"
                  blurDataURL={mediaBlur.studioYoga}
                  className="parallax -z-20 object-cover"
                />
                <div
                  className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(10,12,10,0.72),rgba(10,12,10,0.94))]"
                  aria-hidden
                />
                <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-6">
                  <span className="grid size-12 place-items-center rounded-2xl border border-lime/30 bg-lime/10 text-lime backdrop-blur-md">
                    <Dumbbell className="size-6" aria-hidden />
                  </span>
                  <h2 className="text-3xl font-semibold leading-tight sm:text-4xl md:text-[44px]">
                    Give your gym the{" "}
                    <span className="text-gradient">operating system</span> it
                    deserves
                  </h2>
                  <p className="max-w-lg text-[15px] leading-relaxed text-fg-muted">
                    Set up your plans and timetable today. GYMFLOW handles
                    capacity, bookings and payment records from the first class.
                  </p>
                  <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                    <Link
                      href="/register"
                      className={buttonStyles("primary", "lg", "btn-shine group")}
                    >
                      Create your workspace
                      <ArrowRight
                        className="size-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden
                      />
                    </Link>
                    <Link href="/pricing" className={buttonStyles("secondary", "lg")}>
                      View plans
                    </Link>
                  </div>
                  <p className="text-xs text-fg-dim">
                    Free Starter tier · No card required · KES pricing
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
