"use client";

import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const STATUS_COLORS: Record<string, string> = {
  NEW: "#6366f1", CALLED: "#8b5cf6", FOLLOW_UP: "#f59e0b",
  INTERESTED: "#ec4899", PROPOSAL_SENT: "#06b6d4",
  CLOSED: "#10b981", REJECTED: "#ef4444",
};

const FUNNEL_ORDER = ["NEW", "CALLED", "INTERESTED", "PROPOSAL_SENT", "CLOSED"];

type Props = {
  statusDist: { name: string; count: number }[];
  monthly: { month: string; count: number }[];
  categoryPerf: { name: string; count: number }[];
};

export function DashboardCharts({ statusDist, monthly, categoryPerf }: Props) {
  const funnel = FUNNEL_ORDER.map((s) => ({ name: s.replace("_", " "), count: statusDist.find((d) => d.name === s)?.count || 0 }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <Card>
        <CardHeader><CardTitle>Lead Status Distribution</CardTitle></CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={statusDist} dataKey="count" nameKey="name" outerRadius={90} innerRadius={45} paddingAngle={2}>
                {statusDist.map((s, i) => (<Cell key={i} fill={STATUS_COLORS[s.name] || "#64748b"} />))}
              </Pie>
              <Tooltip contentStyle={{ background: "#0a0a0b", border: "1px solid #2a2a2e", borderRadius: 8 }} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Monthly Leads Added</CardTitle></CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2e" />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
              <Tooltip contentStyle={{ background: "#0a0a0b", border: "1px solid #2a2a2e", borderRadius: 8 }} />
              <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Category Performance</CardTitle></CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryPerf}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2e" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} angle={-20} textAnchor="end" height={60} />
              <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
              <Tooltip contentStyle={{ background: "#0a0a0b", border: "1px solid #2a2a2e", borderRadius: 8 }} />
              <Bar dataKey="count" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Conversion Funnel</CardTitle></CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={funnel} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2e" />
              <XAxis type="number" stroke="#94a3b8" fontSize={11} allowDecimals={false} />
              <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={11} width={110} />
              <Tooltip contentStyle={{ background: "#0a0a0b", border: "1px solid #2a2a2e", borderRadius: 8 }} />
              <Bar dataKey="count" fill="#10b981" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
