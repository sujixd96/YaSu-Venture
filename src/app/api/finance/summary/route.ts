import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [revAgg, projects, advAgg] = await Promise.all([
    prisma.payment.aggregate({ _sum: { amount: true } }),
    prisma.project.findMany({ select: { totalAmount: true, advancePaid: true, status: true, createdAt: true } }),
    prisma.payment.aggregate({ _sum: { amount: true }, where: { type: "ADVANCE" } }),
  ]);

  const totalRevenue = Number(revAgg._sum.amount ?? 0);
  const totalAdvance = Number(advAgg._sum.amount ?? 0);
  const totalContracted = projects.reduce((s, p) => s + Number(p.totalAmount), 0);
  const totalCollected = projects.reduce((s, p) => s + Number(p.advancePaid), 0);
  const pending = Math.max(0, totalContracted - totalCollected);

  // Monthly revenue (last 12 months)
  const payments = await prisma.payment.findMany({ select: { amount: true, receivedAt: true } });
  const map = new Map<string, number>();
  for (const p of payments) {
    const k = `${p.receivedAt.getUTCFullYear()}-${String(p.receivedAt.getUTCMonth() + 1).padStart(2, "0")}`;
    map.set(k, (map.get(k) || 0) + Number(p.amount));
  }
  const monthly = Array.from(map.entries()).sort().slice(-12).map(([month, total]) => ({ month, total }));

  return NextResponse.json({
    totalRevenue, totalAdvance, totalContracted, totalCollected, pending, monthly,
    closedDeals: projects.length,
  });
}
