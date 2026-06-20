import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { formatDateTime } from "@/lib/utils";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function ActivityPage() {
  const items = await prisma.activityLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: {
      user: { select: { name: true } },
      lead: { select: { id: true, businessName: true } },
      project: { select: { id: true, projectName: true } },
    },
  });
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Activity Timeline</h1>
        <p className="text-sm text-muted-foreground">Everything that happened across the workspace.</p>
      </div>
      <Card>
        <CardContent className="p-0 divide-y divide-border/40">
          {items.length === 0 && <div className="p-10 text-center text-sm text-muted-foreground">No activity yet.</div>}
          {items.map((a) => (
            <div key={a.id} className="px-4 py-3 flex items-center justify-between gap-3 text-sm">
              <div className="min-w-0">
                <div><span className="font-medium">{a.action}</span> {a.user && <span className="text-muted-foreground">by {a.user.name}</span>}</div>
                <div className="text-xs text-muted-foreground truncate">
                  {a.lead && <Link href={`/leads/${a.lead.id}`} className="hover:text-primary">{a.lead.businessName}</Link>}
                  {a.lead && a.project && " · "}
                  {a.project && <Link href={`/projects/${a.project.id}`} className="hover:text-primary">{a.project.projectName}</Link>}
                </div>
              </div>
              <div className="text-xs text-muted-foreground whitespace-nowrap">{formatDateTime(a.createdAt)}</div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
