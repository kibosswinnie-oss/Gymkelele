import Link from "next/link";
import { Dumbbell } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <header className="border-b border-line/80">
        <div className="shell flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 rounded-lg" aria-label="GYMFLOW home">
            <span className="grid size-9 place-items-center rounded-xl bg-lime text-lime-ink">
              <Dumbbell className="size-5" strokeWidth={2.4} aria-hidden />
            </span>
            <span className="text-lg font-bold tracking-tight">GYMFLOW</span>
          </Link>
          <Link href="/" className="text-sm text-fg-muted hover:text-fg">Back to home</Link>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-5 py-12">
        <div className="w-full max-w-md">{children}</div>
      </main>
      <p className="px-5 pb-8 text-center text-xs text-fg-dim">
        Secure access for members, trainers and gym administrators.
      </p>
    </div>
  );
}
