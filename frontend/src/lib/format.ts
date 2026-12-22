export function formatKes(amount: number): string {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium",
    timeZone: "Africa/Nairobi",
  }).format(date);
}

export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Nairobi",
  }).format(date);
}

export function formatTimeRange(start: string, end: string): string {
  const from = new Date(start);
  const to = new Date(end);
  const day = new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium",
    timeZone: "Africa/Nairobi",
  }).format(from);
  const startTime = new Intl.DateTimeFormat("en-KE", {
    timeStyle: "short",
    timeZone: "Africa/Nairobi",
  }).format(from);
  const endTime = new Intl.DateTimeFormat("en-KE", {
    timeStyle: "short",
    timeZone: "Africa/Nairobi",
  }).format(to);
  return `${day} · ${startTime} – ${endTime}`;
}
