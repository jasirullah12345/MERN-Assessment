import { cookies } from "next/headers";
import type { Session, User } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import { env } from "@/server/env";

export type SessionWithUser = Session & { user: User };

const SESSION_TTL_MS = env.SESSION_TTL_DAYS * 24 * 60 * 60 * 1000;

export async function createSession(
  userId: string,
  meta?: { userAgent?: string; ip?: string },
): Promise<Session> {
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  return prisma.session.create({
    data: {
      userId,
      expiresAt,
      userAgent: meta?.userAgent ?? null,
      ip: meta?.ip ?? null,
    },
  });
}

export async function setSessionCookie(
  sessionId: string,
  expiresAt: Date,
): Promise<void> {
  const store = await cookies();
  store.set(env.SESSION_COOKIE_NAME, sessionId, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(env.SESSION_COOKIE_NAME);
}

export async function getSessionFromCookie(): Promise<SessionWithUser | null> {
  const store = await cookies();
  const sid = store.get(env.SESSION_COOKIE_NAME)?.value;
  if (!sid) return null;

  const session = await prisma.session.findUnique({
    where: { id: sid },
    include: { user: true },
  });
  if (!session) return null;

  if (session.expiresAt.getTime() <= Date.now()) {
    await prisma.session
      .delete({ where: { id: sid } })
      .catch(() => undefined);
    return null;
  }

  return session;
}

export async function destroySession(sessionId: string): Promise<void> {
  await prisma.session
    .delete({ where: { id: sessionId } })
    .catch(() => undefined);
}
