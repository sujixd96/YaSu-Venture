import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const take = Math.min(parseInt(searchParams.get("take") || "100"), 500);
  const items = await prisma.activityLog.findMany({
    orderBy: { createdAt: "desc" },
    take,
    include: { user: { select: { name: true, email: true } }, lead: { select: { id: true, businessName: true } }, project: { select: { id: true, projectName: true } } },
  });
  return NextResponse.json({ items });
}
