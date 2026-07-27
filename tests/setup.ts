import { config } from "dotenv";
import { afterAll, beforeEach } from "vitest";

// Load .env before anything else imports the env module.
config();

// If TEST_DATABASE_URL is set, redirect all DB access there. Otherwise the
// tests run against DATABASE_URL and will wipe its data on every test.
if (process.env.TEST_DATABASE_URL) {
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
  process.env.DIRECT_URL = process.env.TEST_DATABASE_URL;
} else {
  console.warn(
    "\n⚠️  TEST_DATABASE_URL not set — tests will run against DATABASE_URL.\n" +
      "   Data in that database WILL be truncated between tests.\n" +
      "   For a clean setup, create a dedicated Neon branch and set TEST_DATABASE_URL.\n",
  );
}

// Dynamically import prisma so env validation happens AFTER any env overrides.
const { prisma } = await import("@/server/db/prisma");

beforeEach(async () => {
  // FK order: Referral → Session → User
  await prisma.referral.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});
