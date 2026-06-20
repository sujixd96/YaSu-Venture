import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProjectDetailClient } from "@/components/projects/project-detail-client";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await prisma.project.findUnique({
    where: { id },
    include: { lead: true, payments: { orderBy: { receivedAt: "desc" } } },
  });
  if (!project) notFound();
  return (
    <div className="space-y-4">
      <Link href="/projects" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1">
        <ArrowLeft className="h-4 w-4" /> Back to projects
      </Link>
      <ProjectDetailClient project={JSON.parse(JSON.stringify(project))} />
    </div>
  );
}
