import { customAlphabet } from "nanoid";

// URL-safe alphabet, ambiguous characters (0/O, 1/l/I) removed so codes
// stay readable if a user types one manually.
const ALPHABET =
  "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";

const nano = customAlphabet(ALPHABET, 10);

export function generateReferralCode(): string {
  return nano();
}
