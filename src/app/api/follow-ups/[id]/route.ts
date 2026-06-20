import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { logActivity } from "@/lib/activity";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const body = await req.json();
  const data: Record<string, unknown> = {};
  if (body.completed === true) data.completedAt = new Date();
  if (body.completed === false) data.completedAt = null;
  if (body.dueAt) data.dueAt = new Date(body.dueAt);
  if (body.notes !== undefined) data.notes = body.notes;
  const f = await prisma.followUp.update({ where: { id }, data });
  await logActivity({ userId: user.id, leadId: f.leadId, action: "followup.updated" });
  return NextResponse.json({ followUp: f });
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  await prisma.followUp.delete({ where: { id } });
  await logActivity({ userId: user.id, action: "followup.deleted", meta: { id } });
  return NextResponse.json({ ok: true });
}
