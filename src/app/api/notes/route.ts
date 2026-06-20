import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { noteSchema } from "@/lib/validators";
import { logActivity } from "@/lib/activity";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const parsed = noteSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Validation failed" }, { status: 400 });
  const note = await prisma.note.create({
    data: { leadId: parsed.data.leadId, userId: user.id, text: parsed.data.text },
    include: { user: { select: { name: true } } },
  });
  await logActivity({ userId: user.id, leadId: parsed.data.leadId, action: "note.added" });
  return NextResponse.json({ note });
}
