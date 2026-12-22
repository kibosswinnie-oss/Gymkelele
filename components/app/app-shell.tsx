"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Dumbbell, LogOut, Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { navByRole, roleLabel } from "@/components/app/nav";
import type { UserRole } from "@/lib/types";

export function AppShell({
  role,
  userName,
  userEmail,
  gymName,
  children,
  logoutAction,
}: {
  role: UserRole;
  userName: string;
  userEmail: string;
  gymName?: string | null;
  children: React.ReactNode;
  logoutAction: () => Promise<void>;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = navByRole[role];

  const nav = (
    <nav aria-label="App navigation" className="flex flex-1 flex-col gap-1 px-3 py-4">
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
              active
                ? "bg-lime/12 text-lime"
                : "text-fg-muted hover:bg-surface-2 hover:text-fg",
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  const userBlock = (
    <div className="border-t border-line p-4">
      <p className="truncate text-sm font-medium text-fg">{userName}</p>
      <p className="truncate text-xs text-fg-dim">{userEmail}</p>
      <p className="mt-1 text-xs text-lime">{roleLabel[role]}{gymName ? ` · ${gymName}` : ""}</p>
      <form action={logoutAction} className="mt-3">
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-fg-muted hover:bg-surface-2 hover:text-fg"
        >
          <LogOut className="size-3.5" aria-hidden />
          Sign out
        </button>
      </form>
    </div>
  );

  return (
    <div className="flex min-h-dvh bg-canvas">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-[#0d100d] lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-line px-5">
          <span className="grid size-9 place-items-center rounded-xl bg-lime text-lime-ink">
            <Dumbbell className="size-5" strokeWidth={2.4} aria-hidden />
          </span>
          <span className="text-lg font-bold tracking-tight">GYMFLOW</span>
        </div>
        {nav}
        {userBlock}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b border-line bg-canvas/90 px-4 backdrop-blur-xl lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="grid size-10 place-items-center rounded-lg border border-line text-fg-muted lg:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
            <div className="lg:hidden flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-lg bg-lime text-lime-ink">
                <Dumbbell className="size-4" strokeWidth={2.4} aria-hidden />
              </span>
              <span className="font-bold">GYMFLOW</span>
            </div>
            <p className="hidden text-sm text-fg-muted lg:block">{roleLabel[role]} workspace</p>
          </div>
          <div className="text-right lg:hidden">
            <p className="max-w-[180px] truncate text-sm font-medium">{userName}</p>
          </div>
        </header>

        {open ? (
          <div className="border-b border-line bg-surface lg:hidden">
            {nav}
            {userBlock}
          </div>
        ) : null}

        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
