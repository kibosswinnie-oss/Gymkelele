import Link from "next/link";
import { ArrowRight, ArrowUpRight, Dumbbell, Mail, MapPin } from "lucide-react";
import { site, socialLinks } from "@/lib/site";

const columns = [
  {
    title: "Platform",
    links: [
      { href: "/#features", label: "Features" },
      { href: "/#how-it-works", label: "How it works" },
      { href: "/#payments", label: "M-Pesa payments" },
      { href: "/gyms", label: "Gym directory" },
    ],
  },
  {
    title: "Product",
    links: [
      { href: "/pricing", label: "Membership plans" },
      { href: "/pricing", label: "Platform pricing" },
      { href: "/register", label: "Create a workspace" },
      { href: "/login", label: "Log in" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-surface/30">
      <div
        className="pointer-events-none absolute -top-32 left-1/2 h-64 w-[60rem] -translate-x-1/2 rounded-[100%] bg-lime/[0.04] blur-3xl"
        aria-hidden
      />

      <div className="shell relative grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.15fr]">
        <div className="flex flex-col gap-5">
          <Link href="/" className="flex w-fit items-center gap-2.5" aria-label={`${site.name} home`}>
            <span className="grid size-9 place-items-center rounded-xl bg-lime text-lime-ink shadow-[0_0_24px_-8px_rgba(201,255,77,0.7)]">
              <Dumbbell className="size-5" strokeWidth={2.4} aria-hidden />
            </span>
            <span className="text-lg font-bold tracking-tight">GYMFLOW</span>
          </Link>
          <p className="max-w-sm text-[13.5px] leading-relaxed text-fg-muted">
            {site.description}
          </p>
          <p className="text-[11px] uppercase tracking-[0.16em] text-fg-dim">
            {site.country} · {site.currency} pricing · {site.timezone}
          </p>

          {socialLinks.length > 0 ? (
            <div className="flex items-center gap-2">
              {socialLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  aria-label={link.label}
                  className="grid size-9 place-items-center rounded-full border border-line-strong bg-surface-2 text-fg-muted transition-colors hover:border-lime/40 hover:text-lime"
                >
                  <ArrowUpRight className="size-4" aria-hidden />
                </a>
              ))}
            </div>
          ) : null}
        </div>

        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-dim">
              {column.title}
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-[13.5px] text-fg-muted">
              {column.links.map((link) => (
                <li key={`${column.title}-${link.label}`}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-fg"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="flex flex-col gap-4">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-dim">
            Talk to us
          </h2>
          <a
            href={`mailto:${site.supportEmail}`}
            className="flex items-center gap-2 text-[13.5px] text-fg-muted transition-colors hover:text-lime"
          >
            <Mail className="size-3.5" aria-hidden />
            {site.supportEmail}
          </a>
          <p className="flex items-center gap-2 text-[13.5px] text-fg-muted">
            <MapPin className="size-3.5" aria-hidden />
            Nairobi, Kenya
          </p>
          <p className="text-xs leading-relaxed text-fg-dim">
            Mon – Sat · 08:00 – 18:00 EAT
            <br />
            We reply within one business day.
          </p>
          <Link
            href="/register"
            className="group mt-1 inline-flex w-fit items-center gap-1.5 rounded-full border border-lime/30 bg-lime/10 px-3.5 py-2 text-[12.5px] font-semibold text-lime transition-colors hover:bg-lime/15"
          >
            Start free
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>
      </div>

      <div className="relative border-t border-line">
        <div className="shell flex flex-col gap-2 py-6 text-[11.5px] text-fg-dim sm:flex-row sm:items-center sm:justify-between">
          <p>© {site.copyrightYear} GYMFLOW. All rights reserved.</p>
          <p className="max-w-xl sm:text-right">
            Payments shown on this site are examples. Live M-Pesa requires a
            verified Safaricom Daraja account.
          </p>
        </div>
      </div>
    </footer>
  );
}
