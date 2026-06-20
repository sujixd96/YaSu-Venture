import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { LeadDetailClient } from "@/components/leads/lead-detail-client";

export const dynamic = "force-dynamic";

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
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
  if (!lead) notFound();
  const users = await prisma.user.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  return <LeadDetailClient lead={JSON.parse(JSON.stringify(lead))} users={users} />;
}
