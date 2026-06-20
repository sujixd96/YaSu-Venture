import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { leadUpdateSchema } from "@/lib/validators";
import { logActivity } from "@/lib/activity";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const lead = await prisma.lead.findUnique({
    where: { id },
    include: {
      category: true,
      assignedUser: { select: { id: true, name: true, email: true } },
      notes: { include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" } },
      followUps: { include: { user: { select: { name: true } } }, orderBy: { dueAt: "asc" } },
      project: true,
      activityLogs: { include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 50 },
    },
  });
  if (!lead) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ lead });
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const body = await req.json();
  const parsed = leadUpdateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Validation failed", issues: parsed.error.flatten() }, { status: 400 });
  const before = await prisma.lead.findUnique({ where: { id } });
  if (!before) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const data: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(parsed.data)) if (v !== undefined) data[k] = v === "" ? null : v;
  const lead = await prisma.lead.update({ where: { id }, data });
  if (data.status && before.status !== data.status) {
    await logActivity({ userId: user.id, leadId: id, action: "lead.status_changed", meta: { from: before.status, to: data.status } });
  } else {
    await logActivity({ userId: user.id, leadId: id, action: "lead.updated", meta: { changed: Object.keys(data) } });
  }
  return NextResponse.json({ lead });
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await ctx.params;
  await prisma.lead.delete({ where: { id } });
  await logActivity({ userId: user.id, action: "lead.deleted", meta: { id } });
  return NextResponse.json({ ok: true });
}
