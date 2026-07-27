import { requireUser } from "@/server/auth/guard";
import { ok, fail } from "@/server/http/responses";

export const runtime = "nodejs";

export async function GET() {
  try {
    const { user } = await requireUser();
    return ok({
      id: user.id,
      email: user.email,
      name: user.name,
      referralCode: user.referralCode,
      points: user.points,
    });
  } catch (err) {
    return fail(err);
  }
}
