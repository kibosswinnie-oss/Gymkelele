import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="shell flex flex-1 flex-col items-center justify-center gap-5 py-32 text-center">
        <p className="font-mono text-sm text-lime">404</p>
        <h1 className="text-3xl font-semibold">This page does not exist</h1>
        <p className="max-w-md text-sm text-fg-muted">
          The link may be old or mistyped. Go back to the homepage or open the gym directory.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/" className={buttonStyles("primary", "md")}>
            <ArrowLeft className="size-4" aria-hidden />
            Homepage
          </Link>
          <Link to="/gyms" className={buttonStyles("secondary", "md")}>
            Gym directory
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
