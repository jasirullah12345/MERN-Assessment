import { describe, expect, it } from "vitest";
import { prisma } from "@/server/db/prisma";
import { registerWithReferral } from "@/server/referral/service";

const PASSWORD = "correcthorsebatterystaple";

describe("registerWithReferral", () => {
  it("creates a user with a unique referral code and zero points when no code is provided", async () => {
    const user = await registerWithReferral({
      email: "alice@example.com",
      password: PASSWORD,
      name: "Alice",
    });

    expect(user.email).toBe("alice@example.com");
    expect(user.name).toBe("Alice");
    expect(user.points).toBe(0);
    expect(user.referralCode).toHaveLength(10);

    const referralCount = await prisma.referral.count();
    expect(referralCount).toBe(0);
  });

  it("awards 10 points to the referrer when a valid referral code is used", async () => {
    const referrer = await registerWithReferral({
      email: "referrer@example.com",
      password: PASSWORD,
    });
    expect(referrer.points).toBe(0);

    const referred = await registerWithReferral({
      email: "referred@example.com",
      password: PASSWORD,
      referralCode: referrer.referralCode,
    });
    expect(referred.points).toBe(0);

    const updatedReferrer = await prisma.user.findUnique({
      where: { id: referrer.id },
    });
    expect(updatedReferrer?.points).toBe(10);

    const referral = await prisma.referral.findFirst({
      where: { referrerId: referrer.id },
    });
    expect(referral).not.toBeNull();
    expect(referral?.pointsAwarded).toBe(10);
    expect(referral?.referredUserId).toBe(referred.id);
  });

  it("rejects a non-existent referral code with INVALID_REFERRAL_CODE and does not create the user", async () => {
    await expect(
      registerWithReferral({
        email: "victim@example.com",
        password: PASSWORD,
        referralCode: "NOTREAL999",
      }),
    ).rejects.toMatchObject({ code: "INVALID_REFERRAL_CODE" });

    const userCount = await prisma.user.count();
    expect(userCount).toBe(0);
  });

  it("rejects a duplicate email with EMAIL_TAKEN", async () => {
    await registerWithReferral({
      email: "dup@example.com",
      password: PASSWORD,
    });

    await expect(
      registerWithReferral({
        email: "dup@example.com",
        password: PASSWORD,
      }),
    ).rejects.toMatchObject({ code: "EMAIL_TAKEN" });

    const userCount = await prisma.user.count();
    expect(userCount).toBe(1);
  });

  // THE KEY REQUIREMENT — duplicate rewards are prevented at the DB level.
  it("prevents duplicate rewards — a second Referral for the same referred user is rejected by the DB and points do not double", async () => {
    const referrer = await registerWithReferral({
      email: "referrer@example.com",
      password: PASSWORD,
    });
    const referred = await registerWithReferral({
      email: "referred@example.com",
      password: PASSWORD,
      referralCode: referrer.referralCode,
    });

    // Referrer now has 10 points from the first (only valid) referral.
    let updatedReferrer = await prisma.user.findUnique({
      where: { id: referrer.id },
    });
    expect(updatedReferrer?.points).toBe(10);

    // Attempt to bypass the service and directly insert a second Referral
    // for the same referredUserId — simulating any code path that might
    // try to award again for the same user.
    await expect(
      prisma.referral.create({
        data: {
          referrerId: referrer.id,
          referredUserId: referred.id,
          pointsAwarded: 10,
        },
      }),
    ).rejects.toThrow();

    // Points must remain exactly 10, NOT 20.
    updatedReferrer = await prisma.user.findUnique({
      where: { id: referrer.id },
    });
    expect(updatedReferrer?.points).toBe(10);

    const referralCount = await prisma.referral.count({
      where: { referredUserId: referred.id },
    });
    expect(referralCount).toBe(1);
  });

  it("is safe against concurrent registrations of the same email — only one wins, no double points", async () => {
    const referrer = await registerWithReferral({
      email: "referrer@example.com",
      password: PASSWORD,
    });

    const results = await Promise.allSettled([
      registerWithReferral({
        email: "race@example.com",
        password: PASSWORD,
        referralCode: referrer.referralCode,
      }),
      registerWithReferral({
        email: "race@example.com",
        password: PASSWORD,
        referralCode: referrer.referralCode,
      }),
    ]);

    const fulfilled = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");
    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);

    const updatedReferrer = await prisma.user.findUnique({
      where: { id: referrer.id },
    });
    expect(updatedReferrer?.points).toBe(10);

    const referralCount = await prisma.referral.count({
      where: { referrerId: referrer.id },
    });
    expect(referralCount).toBe(1);
  });

  it("maintains the invariant referrer.points === (number of successful referrals) × POINTS_PER_REFERRAL", async () => {
    const referrer = await registerWithReferral({
      email: "referrer@example.com",
      password: PASSWORD,
    });

    // Three successful referrals sequentially.
    for (let i = 0; i < 3; i++) {
      await registerWithReferral({
        email: `referred-${i}@example.com`,
        password: PASSWORD,
        referralCode: referrer.referralCode,
      });
    }

    const updated = await prisma.user.findUnique({
      where: { id: referrer.id },
    });
    const count = await prisma.referral.count({
      where: { referrerId: referrer.id },
    });

    expect(count).toBe(3);
    expect(updated?.points).toBe(30);
  });
});
