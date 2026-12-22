import bcrypt from "bcryptjs";

const ROUNDS = 12;

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, ROUNDS);
}

export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

/**
 * Constant-ish time rejection for unknown accounts, so a missing user and a
 * wrong password take a similar amount of time.
 */
export async function fakePasswordCheck(): Promise<void> {
  await bcrypt.compare(
    "not-a-real-password",
    "$2a$12$C6UzMDM.H6dfI/f/IKcEe.7YQ0dQ0T6M9HtV9xK1w8C0y2Wj7lJ0.",
  );
}
