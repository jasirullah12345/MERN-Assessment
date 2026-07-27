import { AppError } from "@/server/http/errors";
import { getSessionFromCookie, type SessionWithUser } from "./session";

/**
 * For use in route handlers and RSC. Throws AppError('UNAUTHORIZED') if no
 * valid session is present. Callers in route handlers should wrap in try/catch
 * and pass the error through `fail()`; RSC callers can let it bubble and
 * catch it in an error boundary or redirect.
 */
export async function requireUser(): Promise<SessionWithUser> {
  const session = await getSessionFromCookie();
  if (!session) {
    throw new AppError("UNAUTHORIZED", "Not authenticated", 401);
  }
  return session;
}

export async function getOptionalUser(): Promise<SessionWithUser | null> {
  return getSessionFromCookie();
}
