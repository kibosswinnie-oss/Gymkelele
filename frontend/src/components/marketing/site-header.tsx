import { useEffect, useState, useSyncExternalStore } from "react";
import { Link, useLocation } from "react-router";
import { ArrowUpRight, Dumbbell, LayoutDashboard, Menu, X } from "lucide-react";
import { navLinks, site } from "@/lib/site";
import { buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { useAuth } from "@/lib/auth";

function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function readHash() {
  return window.location.hash;
}

export function SiteHeader() {
  const { pathname, hash } = useLocation();
  const currentHash = useSyncExternalStore(subscribeToHash, readHash, () => "");
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = openFor === pathname;
  const [scrolled, setScrolled] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenFor(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500",
        scrolled
          ? "border-b border-white/8 bg-canvas/80 backdrop-blur-xl supports-[backdrop-filter]:bg-canvas/65"
          : "border-b border-transparent bg-transparent",
      )}
    >
      <div
        className={cn(
          "shell flex items-center justify-between gap-4 transition-all duration-500",
          scrolled ? "h-16" : "h-20",
        )}
      >
        <Link
          to="/"
          className="group flex items-center gap-2.5 rounded-lg"
          aria-label={`${site.name} home`}
        >
          <span className="relative grid size-9 place-items-center rounded-xl bg-lime text-lime-ink shadow-[0_0_28px_-8px_rgba(201,255,77,0.75)] transition-transform duration-500 group-hover:-rotate-6">
            <Dumbbell className="size-5" strokeWidth={2.4} aria-hidden />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[17px] font-bold tracking-tight">GYMFLOW</span>
            <span className="mt-1 hidden text-[10px] font-medium uppercase tracking-[0.2em] text-fg-dim sm:block">
              Kenyan gym OS
            </span>
          </span>
        </Link>

        <nav
          aria-label="Main"
          className="hidden items-center gap-0.5 rounded-full border border-white/6 bg-white/[0.025] p-1 backdrop-blur-md lg:flex"
        >
          {navLinks.map((item) => {
            const [basePath, targetHash] = item.href.split("#");
            const path = basePath.replace(/\/$/, "") || "/";
            const active = path === pathname && (!targetHash || currentHash === `#${targetHash}`);
            return (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  "relative rounded-full px-4 py-2 text-[13.5px] font-medium transition-colors duration-200",
                  active ? "text-fg" : "text-fg-muted hover:bg-white/5 hover:text-fg",
                )}
              >
                {active ? (
                  <span className="absolute inset-0 -z-10 rounded-full bg-white/8" aria-hidden />
                ) : null}
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <Link
              to={user.role === "member" ? "/member/dashboard" : "/member/dashboard"}
              className={cn(buttonStyles("primary", "sm", "btn-shine group"))}
            >
              <LayoutDashboard className="size-4" aria-hidden />
              My workspace
            </Link>
          ) : (
            <>
              <Link to="/login" className={buttonStyles("ghost", "sm")}>
                Log in
              </Link>
              <Link
                to="/register"
                className={cn(buttonStyles("primary", "sm", "btn-shine group"))}
              >
                Start free
                <ArrowUpRight
                  className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden
                />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpenFor(open ? null : pathname)}
          className="grid size-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-fg transition-colors hover:bg-white/10 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      <div
        id="mobile-nav"
        className={cn(
          "lg:hidden",
          "grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <nav
            aria-label="Mobile"
            className="shell flex max-h-[calc(100dvh-5rem)] flex-col gap-1 overflow-y-auto border-t border-white/8 bg-canvas pb-6 pt-4 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.95)]"
          >
            {navLinks.map((item, index) => (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => setOpenFor(null)}
                style={{ transitionDelay: open ? `${index * 40}ms` : "0ms" }}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3 py-3 text-[15px] text-fg-muted transition-all duration-300 hover:bg-white/5 hover:text-fg",
                  open ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
                )}
              >
                {item.label}
                <ArrowUpRight className="size-4 text-fg-dim" aria-hidden />
              </Link>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-2">
              {user ? (
                <Link
                  to="/member/dashboard"
                  onClick={() => setOpenFor(null)}
                  className={buttonStyles("primary", "md", "col-span-2 w-full")}
                >
                  My workspace
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setOpenFor(null)}
                    className={buttonStyles("secondary", "md", "w-full")}
                  >
                    Log in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setOpenFor(null)}
                    className={buttonStyles("primary", "md", "w-full")}
                  >
                    Start free
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
