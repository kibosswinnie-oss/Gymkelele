type ClassValue = string | number | null | false | undefined;

/** Minimal class name joiner, same rule as the rest of the project. */
export function cn(...values: ClassValue[]): string {
  return values.filter(Boolean).join(" ");
}
