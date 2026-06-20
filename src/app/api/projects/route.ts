import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { projectSchema } from "@/lib/validators";
import { logActivity } from "@/lib/activity";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const items = await prisma.project.findMany({
    include: { lead: { select: { id: true, businessName: true } }, payments: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const parsed = projectSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Validation failed", issues: parsed.error.flatten() }, { status: 400 });
  const d = parsed.data;

  const project = await prisma.$transaction(async (tx) => {
    const p = await tx.project.create({
      data: {
        leadId: d.leadId,
        clientName: d.clientName,
        projectName: d.projectName,
        totalAmount: d.totalAmount,
        advancePaid: d.advancePaid,
        deliveryDate: d.deliveryDate ? new Date(d.deliveryDate) : null,
        progress: d.progress,
        status: d.status,
      },
    });
    if (d.advancePaid > 0) {
      await tx.payment.create({ data: { projectId: p.id, amount: d.advancePaid, type: "ADVANCE" } });
    }
    await tx.lead.update({ where: { id: d.leadId }, data: { status: "CLOSED" } });
    return p;
  });

  await logActivity({ userId: user.id, leadId: d.leadId, projectId: project.id, action: "project.created" });
  return NextResponse.json({ project });
}
