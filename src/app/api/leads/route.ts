import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { leadCreateSchema } from "@/lib/validators";
import { logActivity } from "@/lib/activity";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const category = searchParams.get("category") || undefined;
  const status = searchParams.get("status") || undefined;
  const assigned = searchParams.get("assigned") || undefined;
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const take = Math.min(parseInt(searchParams.get("take") || "50"), 200);
  const skip = parseInt(searchParams.get("skip") || "0");

  const where: Record<string, unknown> = {};
  if (q) where.OR = [
    { businessName: { contains: q, mode: "insensitive" } },
    { phone: { contains: q } },
    { website: { contains: q, mode: "insensitive" } },
    { ownerName: { contains: q, mode: "insensitive" } },
  ];
  if (category) where.categoryId = category;
  if (status) where.status = status;
  if (assigned) where.assignedUserId = assigned;
  if (from || to) where.createdAt = { ...(from ? { gte: new Date(from) } : {}), ...(to ? { lte: new Date(to) } : {}) };

  const [items, total] = await Promise.all([
    prisma.lead.findMany({
      where,
      include: { category: true, assignedUser: { select: { id: true, name: true, email: true } }, _count: { select: { notes: true, followUps: true } } },
      orderBy: { createdAt: "desc" },
      take, skip,
    }),
    prisma.lead.count({ where }),
  ]);
  return NextResponse.json({ items, total });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const parsed = leadCreateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Validation failed", issues: parsed.error.flatten() }, { status: 400 });
  const d = parsed.data;
  const lead = await prisma.lead.create({
    data: {
      businessName: d.businessName,
      ownerName: d.ownerName || null,
      phone: d.phone,
      whatsappLink: d.whatsappLink || null,
      googleReviews: d.googleReviews,
      googleReviewUrl: d.googleReviewUrl || null,
      address: d.address || null,
      website: d.website || null,
      categoryId: d.categoryId,
      leadScore: d.leadScore,
      status: d.status,
      assignedUserId: d.assignedUserId || null,
    },
  });
  await logActivity({ userId: user.id, leadId: lead.id, action: "lead.created", meta: { businessName: lead.businessName } });
  return NextResponse.json({ lead });
}
