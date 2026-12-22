import { Badge } from "@/components/ui/card";
import { useApi } from "@/lib/use-api";
import { formatDateTime, formatKes } from "@/lib/format";
import type { PaymentItem } from "@/types/api";

export default function MemberPayments() {
  const { data, error, loading } = useApi<PaymentItem[]>("/member/payments");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Payments</h1>
        <p className="mt-1.5 text-sm text-fg-muted">
          Every payment keeps its reference, amount, status and time.
        </p>
      </div>

      {error ? (
        <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      ) : null}

      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="border-b border-line text-xs uppercase tracking-wide text-fg-dim">
            <tr>
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3 font-medium">Plan</th>
              <th className="px-4 py-3 font-medium">Amount</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Receipt</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-fg-dim">
                  Loading…
                </td>
              </tr>
            ) : null}

            {!loading && data?.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-fg-muted">
                  No payments yet.
                </td>
              </tr>
            ) : null}

            {data?.map((payment) => (
              <tr key={payment.id}>
                <td className="px-4 py-3 text-fg-muted">{formatDateTime(payment.createdAt)}</td>
                <td className="px-4 py-3">{payment.plan?.name ?? "—"}</td>
                <td className="px-4 py-3 tabular-nums">{formatKes(payment.amountKes)}</td>
                <td className="px-4 py-3">
                  <Badge
                    tone={
                      payment.status === "successful"
                        ? "lime"
                        : payment.status === "pending"
                          ? "warn"
                          : "danger"
                    }
                  >
                    {payment.status}
                    {payment.isDemo ? " · DEMO" : ""}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-xs text-fg-dim">
                  {payment.mpesaReceipt ?? payment.providerReference ?? "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
