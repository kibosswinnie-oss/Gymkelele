import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Card({
  children,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "article" | "li";
}) {
  return (
    <Tag
      className={cn(
        "relative rounded-[var(--radius-card)] border border-line bg-gradient-to-b from-surface-2/70 to-surface p-6 shadow-[0_1px_0_0_rgba(255,255,255,0.04)_inset]",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function Badge({
  children,
  tone = "lime",
  className,
}: {
  children: ReactNode;
  tone?: "lime" | "neutral" | "warn" | "danger" | "info";
  className?: string;
}) {
  const tones = {
    lime: "bg-lime/12 text-lime border-lime/25",
    neutral: "bg-surface-3 text-fg-muted border-line-strong",
    warn: "bg-warn/12 text-warn border-warn/25",
    danger: "bg-danger/12 text-danger border-danger/25",
    info: "bg-info/12 text-info border-info/25",
  } as const;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Eyebrow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-lime",
        className,
      )}
    >
      <span className="h-px w-6 bg-lime/50" aria-hidden />
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className,
  titleAs: Title = "h2",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
  titleAs?: "h1" | "h2" | "h3";
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <Title className="max-w-2xl text-3xl font-semibold leading-[1.1] sm:text-4xl md:text-[42px]">
        {title}
      </Title>
      {description ? (
        <p className="max-w-2xl text-[15.5px] leading-relaxed text-fg-muted md:text-base">
          {description}
        </p>
      ) : null}
    </div>
  );
}
