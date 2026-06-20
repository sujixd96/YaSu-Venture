import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomBytes } from "crypto";
import { prisma } from "./prisma";
import { signJwt, verifyJwt, type JwtPayload } from "./jwt";

export const COOKIE_NAME = "yasu_session";
const SESSION_TTL_SEC = 60 * 60 * 24 * 7;

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

export async function createSession(userId: string, email: string, role: "ADMIN" | "SALES_EXECUTIVE") {
  const raw = randomBytes(32).toString("hex");
  const tokenHash = sha256(raw);
  const expiresAt = new Date(Date.now() + SESSION_TTL_SEC * 1000);
  const h = await headers();
  const session = await prisma.session.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
      userAgent: h.get("user-agent") ?? null,
      ip: h.get("x-forwarded-for")?.split(",")[0] ?? null,
    },
  });
  const jwt = await signJwt({ sub: userId, email, role, sid: session.id }, SESSION_TTL_SEC);
  const jar = await cookies();
  jar.set(COOKIE_NAME, jwt, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
  return { jwt, sessionId: session.id };
}

export async function destroyCurrentSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (token) {
    const payload = await verifyJwt(token);
    if (payload?.sid) {
      await prisma.session.deleteMany({ where: { id: payload.sid } }).catch(() => {});
    }
  }
  jar.delete(COOKIE_NAME);
}

export async function getCurrentUser() {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const payload = await verifyJwt(token);
  if (!payload) return null;
  const session = await prisma.session.findUnique({ where: { id: payload.sid }, include: { user: true } });
  if (!session || session.expiresAt < new Date()) return null;
  return session.user;
}

export async function requireUser() {
  const u = await getCurrentUser();
  if (!u) redirect("/login");
  return u;
}

export async function requireAdmin() {
  const u = await requireUser();
  if (u.role !== "ADMIN") redirect("/dashboard");
  return u;
}

export type SessionPayload = JwtPayload;
