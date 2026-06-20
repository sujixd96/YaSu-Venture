import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardCharts } from "@/components/dashboard/dashboard-charts";
import { formatCurrency } from "@/lib/utils";
import { Users, PhoneCall, Heart, CalendarClock, CheckCircle2, XCircle, TrendingUp, Wallet, AlertCircle } from "lucide-react";

export const dynamic = "force-dynamic";

async function loadData() {
  const [
    totalLeads, byStatusRaw, totalCalls, byCategoryRaw, monthlyRaw,
    paymentsAgg, advanceAgg, projects,
  ] = await Promise.all([
    prisma.lead.count(),
    prisma.lead.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.activityLog.count({ where: { action: { in: ["lead.status_changed", "call.logged"] } } }),
    prisma.lead.groupBy({ by: ["categoryId"], _count: { _all: true }, orderBy: { _count: { categoryId: "desc" } }, take: 8 }),
    prisma.$queryRaw<Array<{ month: string; count: bigint }>>`
      SELECT TO_CHAR(date_trunc('month', "createdAt"), 'YYYY-MM') as month, COUNT(*)::bigint as count
      FROM "Lead"
      WHERE "createdAt" >= now() - interval '12 months'
      GROUP BY 1 ORDER BY 1`,
    prisma.payment.aggregate({ _sum: { amount: true } }),
    prisma.payment.aggregate({ _sum: { amount: true }, where: { type: "ADVANCE" } }),
    prisma.project.findMany({ select: { totalAmount: true, advancePaid: true } }),
  ]);

  const statusMap = Object.fromEntries(byStatusRaw.map((r) => [r.status, r._count._all]));
  const interested = statusMap.INTERESTED || 0;
  const followUp = statusMap.FOLLOW_UP || 0;
  const closed = statusMap.CLOSED || 0;
  const rejected = statusMap.REJECTED || 0;
  const conversion = totalLeads > 0 ? Math.round((closed / totalLeads) * 1000) / 10 : 0;

  const revenue = Number(paymentsAgg._sum.amount ?? 0);
  const totalContracted = projects.reduce((s, p) => s + Number(p.totalAmount), 0);
  const totalCollected = projects.reduce((s, p) => s + Number(p.advancePaid), 0);
  const pending = Math.max(0, totalContracted - totalCollected);

  // Category labels
  const cats = await prisma.category.findMany({ where: { id: { in: byCategoryRaw.map((c) => c.categoryId) } } });
  const catName = new Map(cats.map((c) => [c.id, c.name]));
  const categoryPerf = byCategoryRaw.map((c) => ({ name: catName.get(c.categoryId) || "—", count: c._count._all }));

  const monthly = monthlyRaw.map((r) => ({ month: r.month, count: Number(r.count) }));
  const statusDist = byStatusRaw.map((r) => ({ name: r.status, count: r._count._all }));

  return {
    kpis: { totalLeads, totalCalls, interested, followUp, closed, rejected, conversion, revenue, pending, advance: Number(advanceAgg._sum.amount ?? 0) },
    charts: { statusDist, monthly, categoryPerf },
  };
}

export default async function DashboardPage() {
  const { kpis, charts } = await loadData();

  const cards = [
    { label: "Total Leads", value: kpis.totalLeads, icon: Users, tint: "text-sky-400" },
    { label: "Total Calls", value: kpis.totalCalls, icon: PhoneCall, tint: "text-violet-400" },
    { label: "Interested", value: kpis.interested, icon: Heart, tint: "text-pink-400" },
    { label: "Follow-ups", value: kpis.followUp, icon: CalendarClock, tint: "text-amber-400" },
    { label: "Closed Deals", value: kpis.closed, icon: CheckCircle2, tint: "text-emerald-400" },
    { label: "Rejected", value: kpis.rejected, icon: XCircle, tint: "text-red-400" },
    { label: "Conversion Rate", value: `${kpis.conversion}%`, icon: TrendingUp, tint: "text-indigo-400" },
    { label: "Revenue Generated", value: formatCurrency(kpis.revenue), icon: Wallet, tint: "text-emerald-400" },
    { label: "Pending Payments", value: formatCurrency(kpis.pending), icon: AlertCircle, tint: "text-amber-400" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Real-time overview of leads, deals, and revenue.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-3 gap-3 md:gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.label} className="hover:border-primary/40 transition-colors">
              <CardContent className="p-4 md:p-5 flex items-center gap-4">
                <div className={`h-10 w-10 rounded-lg bg-card-foreground/5 flex items-center justify-center ${c.tint}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs text-muted-foreground truncate">{c.label}</div>
                  <div className="text-lg md:text-xl font-semibold truncate">{c.value}</div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <DashboardCharts
        statusDist={charts.statusDist}
        monthly={charts.monthly}
        categoryPerf={charts.categoryPerf}
      />
    </div>
  );
}
