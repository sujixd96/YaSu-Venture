import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { paymentSchema } from "@/lib/validators";
import { logActivity } from "@/lib/activity";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const parsed = paymentSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Validation failed" }, { status: 400 });
  const d = parsed.data;
  const payment = await prisma.$transaction(async (tx) => {
    const p = await tx.payment.create({ data: { projectId: d.projectId, amount: d.amount, type: d.type, note: d.note || null } });
    await tx.project.update({
      where: { id: d.projectId },
      data: { advancePaid: { increment: d.amount } },
    });
    return p;
  });
  await logActivity({ userId: user.id, projectId: d.projectId, action: "payment.received", meta: { amount: d.amount, type: d.type } });
  return NextResponse.json({ payment });
}
