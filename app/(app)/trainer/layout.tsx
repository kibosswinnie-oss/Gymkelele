import { requireRole } from "@/lib/auth";

export default async function TrainerLayout({ children }: { children: React.ReactNode }) {
  await requireRole(["trainer"]);
  return <>{children}</>;
}
