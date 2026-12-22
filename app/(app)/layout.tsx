import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { logoutAction } from "@/app/auth/actions";
import { AppShell } from "@/components/app/app-shell";

async function ShellWithUser({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const gymName =
    user.profile.role === "super_admin" ? "Platform" : user.memberships[0]?.gym?.name ?? null;

  return (
    <AppShell
      role={user.profile.role}
      userName={user.profile.full_name}
      userEmail={user.profile.email}
      gymName={gymName}
      logoutAction={logoutAction}
    >
      {children}
    </AppShell>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-canvas text-sm text-fg-muted">
          Loading workspace…
        </div>
      }
    >
      <ShellWithUser>{children}</ShellWithUser>
    </Suspense>
  );
}
