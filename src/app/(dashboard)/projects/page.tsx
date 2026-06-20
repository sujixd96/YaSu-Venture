import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const items = await prisma.project.findMany({
    include: { lead: { select: { id: true, businessName: true } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
        <p className="text-sm text-muted-foreground">Active engagements from closed leads.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {items.map((p) => {
          const total = Number(p.totalAmount);
          const paid = Number(p.advancePaid);
          const pending = Math.max(0, total - paid);
          return (
            <Link key={p.id} href={`/projects/${p.id}`}>
              <Card className="hover:border-primary/40 transition-colors h-full">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{p.projectName}</div>
                      <div className="text-xs text-muted-foreground truncate">{p.clientName}</div>
                    </div>
                    <Badge variant={p.status === "COMPLETED" ? "success" : p.status === "CANCELLED" ? "destructive" : "info"}>{p.status}</Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div><div className="text-muted-foreground">Total</div><div className="font-medium">{formatCurrency(total)}</div></div>
                    <div><div className="text-muted-foreground">Paid</div><div className="font-medium text-emerald-400">{formatCurrency(paid)}</div></div>
                    <div><div className="text-muted-foreground">Pending</div><div className="font-medium text-amber-400">{formatCurrency(pending)}</div></div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1"><span className="text-muted-foreground">Progress</span><span>{p.progress}%</span></div>
                    <div className="h-1.5 rounded-full bg-muted overflow-hidden"><div className="h-full bg-primary" style={{ width: `${p.progress}%` }} /></div>
                  </div>
                  {p.deliveryDate && <div className="text-xs text-muted-foreground">Delivery: {formatDate(p.deliveryDate)}</div>}
                </CardContent>
              </Card>
            </Link>
          );
        })}
        {items.length === 0 && <Card className="md:col-span-2 xl:col-span-3"><CardContent className="p-10 text-center text-sm text-muted-foreground">No projects yet. Close a lead to create one.</CardContent></Card>}
      </div>
    </div>
  );
}
