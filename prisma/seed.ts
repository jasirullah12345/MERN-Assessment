import "dotenv/config";
import { prisma } from "../src/server/db/prisma";
import { registerWithReferral } from "../src/server/referral/service";
import { buildReferralLink } from "../src/lib/url";

const DEMO_EMAILS = [
  "demo@example.com",
  "alice@example.com",
  "bob@example.com",
];

const PASSWORD = "DemoLoop123!Strong";

async function main() {
  console.log("🌱  Seeding Loop demo data…\n");

  // Remove any prior seed data for these emails so the script is idempotent.
  // Other data in the database is left untouched.
  const deleted = await prisma.user.deleteMany({
    where: { email: { in: DEMO_EMAILS } },
  });
  if (deleted.count > 0) {
    console.log(`   cleared ${deleted.count} existing seed user(s)`);
  }

  // 1. The demo referrer — the account you'll actually sign in with.
  const demo = await registerWithReferral({
    email: "demo@example.com",
    password: PASSWORD,
    name: "Demo",
  });

  // 2 & 3. Two users signing up through demo's referral code — this
  // runs the real service (transaction + point award + constraint checks),
  // so a successful seed is itself a smoke test of the referral flow.
  const alice = await registerWithReferral({
    email: "alice@example.com",
    password: PASSWORD,
    name: "Alice Wonder",
    referralCode: demo.referralCode,
  });

  const bob = await registerWithReferral({
    email: "bob@example.com",
    password: PASSWORD,
    name: "Bob Newman",
    referralCode: demo.referralCode,
  });

  const demoAfter = await prisma.user.findUniqueOrThrow({
    where: { id: demo.id },
  });

  console.log("\n✅  Seeded:");
  console.log(
    `   demo    ${demo.email.padEnd(22)} points=${demoAfter.points}  code=${demo.referralCode}`,
  );
  console.log(
    `   alice   ${alice.email.padEnd(22)} referred by demo`,
  );
  console.log(
    `   bob     ${bob.email.padEnd(22)} referred by demo`,
  );

  console.log("\n🔑  Sign in as:");
  console.log(`   email:    demo@example.com`);
  console.log(`   password: ${PASSWORD}`);

  console.log("\n🔗  Demo referral link:");
  console.log(`   ${buildReferralLink(demo.referralCode)}\n`);
}

main()
  .catch((err) => {
    console.error("\n❌  Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
