import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { followUpSchema } from "@/lib/validators";
import { logActivity } from "@/lib/activity";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const scope = searchParams.get("scope") || "upcoming";
  const where: Record<string, unknown> = scope === "upcoming" ? { completedAt: null } : {};
  const items = await prisma.followUp.findMany({
    where,
    include: { lead: { select: { id: true, businessName: true, phone: true, status: true } }, user: { select: { name: true } } },
    orderBy: { dueAt: "asc" },
    take: 200,
  });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const parsed = followUpSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Validation failed" }, { status: 400 });
  const f = await prisma.followUp.create({
    data: {
      leadId: parsed.data.leadId,
      userId: user.id,
      dueAt: new Date(parsed.data.dueAt),
      notes: parsed.data.notes || null,
    },
  });
  await prisma.lead.update({ where: { id: parsed.data.leadId }, data: { status: "FOLLOW_UP" } }).catch(() => {});
  await logActivity({ userId: user.id, leadId: parsed.data.leadId, action: "followup.created", meta: { dueAt: f.dueAt } });
  return NextResponse.json({ followUp: f });
}
