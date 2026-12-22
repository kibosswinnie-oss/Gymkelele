import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { Badge, SectionHeading } from "@/components/ui/card";
import { buttonStyles } from "@/components/ui/button";
import { Reveal } from "@/components/marketing/motion";
import { demoGyms } from "@/lib/demo-content";
import { fallbackGymImage, gymImage } from "@/lib/gym-media";
import { mediaBlur } from "@/lib/media-blur";
import { formatKes } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Gyms",
  description:
    "Discover gyms and studios on GYMFLOW — locations, class specialities and membership pricing.",
};

export default function GymsPage() {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <SiteHeader />

      <main id="main" className="flex-1">
        {/* Hero */}
        <section className="relative isolate overflow-hidden border-b border-line">
          <Image
            src="/media/hero-gym.jpg"
            alt=""
            fill
            preload
            sizes="100vw"
            placeholder="blur"
            blurDataURL={mediaBlur.heroGym}
            className="hero-zoom -z-30 object-cover object-[55%_center] opacity-60"
          />
          <div
            className="absolute inset-0 -z-20 bg-[linear-gradient(100deg,rgba(10,12,10,0.97)_10%,rgba(10,12,10,0.75)_55%,rgba(10,12,10,0.45))]"
            aria-hidden
          />
          <div className="absolute inset-0 -z-20 bg-gradient-to-t from-canvas via-transparent to-canvas/70" aria-hidden />

          <div className="shell relative py-24 sm:py-28">
            <div className="flex max-w-2xl flex-col items-start gap-5">
              <Reveal>
                <Badge tone="warn" className="backdrop-blur-md">
                  <Sparkles className="size-3.5" aria-hidden />
                  Sample directory
                </Badge>
              </Reveal>
              <Reveal delay={60}>
                <h1 className="text-4xl font-semibold leading-[1.03] sm:text-5xl md:text-6xl">
                  Gyms on <span className="text-gradient">GYMFLOW</span>
                </h1>
              </Reveal>
              <Reveal delay={120}>
                <p className="max-w-xl text-[15.5px] leading-relaxed text-fg-muted">
                  Discover Kenyan gyms and studios — locations, class
                  specialities and starting membership prices in KES. The
                  listings below are illustrative until the public directory is
                  wired to live records.
                </p>
              </Reveal>
              <Reveal delay={180}>
                <div className="flex flex-col gap-3 pt-1 sm:flex-row">
                  <Link href="/pricing" className={buttonStyles("primary", "md", "group")}>
                    Compare member plans
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </Link>
                  <Link href="/register" className={buttonStyles("secondary", "md")}>
                    List your gym
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Directory */}
        <section className="section">
          <div className="shell flex flex-col gap-10">
            <Reveal>
              <SectionHeading
                eyebrow={`${demoGyms.length} sample listings`}
                title="Find a gym that fits your training"
                description="Filtering and search arrive with the live directory. Each card shows the starting price a member would see in KES."
              />
            </Reveal>

            <ul className="grid gap-5 md:grid-cols-2">
              {demoGyms.map((gym, index) => {
                const image = gymImage[gym.slug] ?? fallbackGymImage;
                return (
                  <li key={gym.slug}>
                    <Reveal delay={index * 80} className="h-full">
                      <article className="group flex h-full flex-col overflow-hidden rounded-[calc(var(--radius-card)+0.25rem)] border border-line bg-surface transition-all duration-500 hover:-translate-y-1 hover:border-lime/30 hover:shadow-[0_40px_80px_-50px_rgba(0,0,0,0.9)]">
                        <div className="relative aspect-[16/9] overflow-hidden">
                          <Image
                            src={image.src}
                            alt={image.alt}
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                            placeholder="blur"
                            blurDataURL={image.blur}
                            className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/25 to-transparent" aria-hidden />
                          <div className="absolute left-4 top-4">
                            <span className="rounded-full border border-white/15 bg-canvas/70 px-3 py-1 text-[11px] font-medium text-fg-muted backdrop-blur-md">
                              {gym.city}
                            </span>
                          </div>
                          <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                            <div>
                              <h2 className="text-lg font-semibold leading-tight drop-shadow">
                                {gym.name}
                              </h2>
                              <p className="mt-1 flex items-center gap-1.5 text-xs text-fg-muted">
                                <MapPin className="size-3" aria-hidden />
                                {gym.area}, {gym.city}
                              </p>
                            </div>
                            <span className="shrink-0 rounded-full border border-lime/25 bg-canvas/80 px-2.5 py-1 text-[11px] font-semibold text-lime backdrop-blur-md">
                              From {formatKes(gym.fromPriceKes)}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-1 flex-col gap-4 p-6 pt-5">
                          <p className="text-[13.5px] leading-relaxed text-fg-muted">
                            {gym.summary}
                          </p>

                          <div className="flex flex-wrap gap-1.5">
                            {gym.specialities.map((speciality) => (
                              <span
                                key={speciality}
                                className="rounded-full border border-line-strong bg-surface-2 px-2.5 py-1 text-[11px] text-fg-muted"
                              >
                                {speciality}
                              </span>
                            ))}
                          </div>

                          <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
                            <div className="flex flex-col gap-1.5 text-[11.5px] text-fg-dim">
                              <span className="flex items-center gap-1.5">
                                <Clock className="size-3.5" aria-hidden />
                                {gym.openHours}
                              </span>
                              <span className="flex items-center gap-1.5">
                                <Users className="size-3.5" aria-hidden />
                                {gym.members} members
                              </span>
                            </div>
                            <Link
                              href="/pricing"
                              className={buttonStyles("secondary", "sm", "group/btn")}
                            >
                              View plans
                              <ArrowRight className="size-3.5 transition-transform group-hover/btn:translate-x-0.5" aria-hidden />
                            </Link>
                          </div>
                        </div>
                      </article>
                    </Reveal>
                  </li>
                );
              })}
            </ul>

            <Reveal>
              <div className="flex flex-col items-start gap-4 rounded-[var(--radius-card)] border border-line bg-surface/60 p-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-fg-muted">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-fg-dim" aria-hidden />
                  <span>
                    <strong className="text-fg">Integrity note:</strong> no gym
                    has been contacted and no member figures are real. This
                    directory is sample marketing content until the gym
                    management module is wired to Supabase.
                  </span>
                </p>
                <Link href="/register" className={buttonStyles("primary", "sm", "shrink-0")}>
                  List your gym
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
