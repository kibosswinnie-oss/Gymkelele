type ClassValue = string | number | null | false | undefined;

/**
 * Minimal class name joiner. The project intentionally avoids clsx/tailwind-merge
 * so class conflicts stay explicit at the call site.
 */
export function cn(...values: ClassValue[]): string {
  return values.filter(Boolean).join(" ");
}
