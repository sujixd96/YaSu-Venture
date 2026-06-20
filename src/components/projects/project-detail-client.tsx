"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils";

type Project = {
  id: string; projectName: string; clientName: string; status: string;
  progress: number; totalAmount: string; advancePaid: string;
  deliveryDate: string | null; createdAt: string;
  lead: { id: string; businessName: string };
  payments: { id: string; amount: string; type: string; receivedAt: string; note: string | null }[];
};

export function ProjectDetailClient({ project }: { project: Project }) {
  const router = useRouter();
  const [amount, setAmount] = useState(0);
  const [type, setType] = useState("MILESTONE");
  const [progress, setProgress] = useState(project.progress);
  const [status, setStatus] = useState(project.status);

  const total = Number(project.totalAmount);
  const paid = Number(project.advancePaid);
  const pending = Math.max(0, total - paid);

  async function logPayment() {
    if (amount <= 0) return toast.error("Amount > 0");
    const r = await fetch("/api/payments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ projectId: project.id, amount, type }) });
    if (r.ok) { toast.success("Payment recorded"); setAmount(0); router.refresh(); }
    else toast.error("Failed");
  }

  async function saveMeta() {
    const r = await fetch(`/api/projects/${project.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ progress, status }) });
    if (r.ok) { toast.success("Updated"); router.refresh(); }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold">{project.projectName}</h1>
              <div className="text-sm text-muted-foreground">{project.clientName} · from lead {project.lead.businessName}</div>
            </div>
            <Badge variant={status === "COMPLETED" ? "success" : status === "CANCELLED" ? "destructive" : "info"}>{status}</Badge>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            <div><div className="text-muted-foreground text-xs">Total</div><div className="font-semibold">{formatCurrency(total)}</div></div>
            <div><div className="text-muted-foreground text-xs">Collected</div><div className="font-semibold text-emerald-400">{formatCurrency(paid)}</div></div>
            <div><div className="text-muted-foreground text-xs">Pending</div><div className="font-semibold text-amber-400">{formatCurrency(pending)}</div></div>
            <div><div className="text-muted-foreground text-xs">Delivery</div><div className="font-semibold">{project.deliveryDate ? formatDate(project.deliveryDate) : "—"}</div></div>
          </div>
          <div>
            <div className="flex items-center justify-between text-xs mb-1"><span className="text-muted-foreground">Progress</span><span>{progress}%</span></div>
            <div className="h-2 rounded-full bg-muted overflow-hidden"><div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} /></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <Label>Progress</Label>
              <Select value={String(progress)} onValueChange={(v) => setProgress(parseInt(v))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{[0, 25, 50, 75, 100].map((n) => <SelectItem key={n} value={String(n)}>{n}%</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="ON_HOLD">On hold</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end"><Button onClick={saveMeta} className="w-full">Save</Button></div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Payments</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2 items-end">
            <div><Label>Amount</Label><Input type="number" value={amount} onChange={(e) => setAmount(parseFloat(e.target.value) || 0)} /></div>
            <div>
              <Label>Type</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ADVANCE">Advance</SelectItem>
                  <SelectItem value="MILESTONE">Milestone</SelectItem>
                  <SelectItem value="FINAL">Final</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2"><Button onClick={logPayment} className="w-full"><Plus className="h-4 w-4" /> Record payment</Button></div>
          </div>
          <div className="space-y-1.5">
            {project.payments.length === 0 && <div className="text-sm text-muted-foreground">No payments yet.</div>}
            {project.payments.map((p) => (
              <div key={p.id} className="flex items-center justify-between border-b border-border/40 py-2 text-sm">
                <div>
                  <div className="font-medium">{formatCurrency(p.amount)}</div>
                  <div className="text-xs text-muted-foreground">{p.type} · {formatDateTime(p.receivedAt)}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
