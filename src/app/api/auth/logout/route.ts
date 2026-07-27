import { cookies } from "next/headers";
import { env } from "@/server/env";
import {
  clearSessionCookie,
  destroySession,
} from "@/server/auth/session";
import { ok, fail } from "@/server/http/responses";

export const runtime = "nodejs";

export async function POST() {
  try {
    const store = await cookies();
    const sid = store.get(env.SESSION_COOKIE_NAME)?.value;
    if (sid) {
      await destroySession(sid);
    }
    await clearSessionCookie();
    return ok({ success: true });
  } catch (err) {
    return fail(err);
  }
}
