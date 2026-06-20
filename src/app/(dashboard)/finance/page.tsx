import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { FinanceCharts } from "@/components/finance/finance-charts";

export const dynamic = "force-dynamic";

export default async function FinancePage() {
  const [paymentsAgg, advanceAgg, projects, payments] = await Promise.all([
    prisma.payment.aggregate({ _sum: { amount: true } }),
    prisma.payment.aggregate({ _sum: { amount: true }, where: { type: "ADVANCE" } }),
    prisma.project.findMany({ select: { totalAmount: true, advancePaid: true } }),
    prisma.payment.findMany({ select: { amount: true, receivedAt: true }, orderBy: { receivedAt: "asc" } }),
  ]);

  const revenue = Number(paymentsAgg._sum.amount ?? 0);
  const advance = Number(advanceAgg._sum.amount ?? 0);
  const contracted = projects.reduce((s, p) => s + Number(p.totalAmount), 0);
  const collected = projects.reduce((s, p) => s + Number(p.advancePaid), 0);
  const pending = Math.max(0, contracted - collected);

  const map = new Map<string, number>();
  for (const p of payments) {
    const k = `${p.receivedAt.getUTCFullYear()}-${String(p.receivedAt.getUTCMonth() + 1).padStart(2, "0")}`;
    map.set(k, (map.get(k) || 0) + Number(p.amount));
  }
  const monthly = Array.from(map.entries()).sort().slice(-12).map(([month, total]) => ({ month, total }));

  const cards = [
    { label: "Revenue", value: formatCurrency(revenue), tint: "text-emerald-400" },
    { label: "Advance Received", value: formatCurrency(advance), tint: "text-sky-400" },
    { label: "Total Contracted", value: formatCurrency(contracted), tint: "text-violet-400" },
    { label: "Pending Payments", value: formatCurrency(pending), tint: "text-amber-400" },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Finance</h1>
        <p className="text-sm text-muted-foreground">Live revenue and outstanding payments.</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {cards.map((c) => (
          <Card key={c.label}><CardContent className="p-4"><div className="text-xs text-muted-foreground">{c.label}</div><div className={`text-xl font-semibold ${c.tint}`}>{c.value}</div></CardContent></Card>
        ))}
      </div>
      <Card>
        <CardHeader><CardTitle>Monthly Revenue</CardTitle></CardHeader>
        <CardContent className="h-80"><FinanceCharts data={monthly} /></CardContent>
      </Card>
    </div>
  );
}
