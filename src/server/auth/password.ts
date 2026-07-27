import { hash, verify } from "@node-rs/argon2";

// OWASP-recommended argon2id parameters (as of 2024/2025).
// 19 MiB memory, 2 iterations, 1 lane, 32-byte output.
// algorithm=2 → Argon2id (using literal because Algorithm is a const enum,
// which is incompatible with our isolatedModules tsconfig).
const ARGON2_OPTS = {
  algorithm: 2 as const,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
  outputLen: 32,
} as const;

export async function hashPassword(password: string): Promise<string> {
  return hash(password, ARGON2_OPTS);
}

export async function verifyPassword(
  storedHash: string,
  password: string,
): Promise<boolean> {
  try {
    return await verify(storedHash, password);
  } catch {
    return false;
  }
}

// Lazily-computed dummy hash used by login to preserve constant-time behavior
// when the requested user does not exist. Without this, attackers can enumerate
// valid emails by comparing response times of "user not found" vs "wrong pass".
let dummyHashPromise: Promise<string> | null = null;

export function getDummyHash(): Promise<string> {
  if (!dummyHashPromise) {
    dummyHashPromise = hashPassword(
      "__constant_time_placeholder__for_login_timing__",
    );
  }
  return dummyHashPromise;
}
