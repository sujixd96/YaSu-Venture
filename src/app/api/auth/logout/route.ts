import { NextResponse } from "next/server";
import { destroyCurrentSession, getCurrentUser } from "@/lib/auth";
import { logActivity } from "@/lib/activity";

export async function POST() {
  const u = await getCurrentUser();
  if (u) await logActivity({ userId: u.id, action: "user.logout" });
  await destroyCurrentSession();
  return NextResponse.json({ ok: true });
}
