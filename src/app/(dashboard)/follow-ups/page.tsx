"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Check, Trash2, Phone } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/utils";

type F = {
  id: string; dueAt: string; completedAt: string | null; notes: string | null;
  lead: { id: string; businessName: string; phone: string; status: string };
  user: { name: string };
};

export default function FollowUpsPage() {
  const [items, setItems] = useState<F[]>([]);
  const [scope, setScope] = useState<"upcoming" | "all">("upcoming");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const r = await fetch(`/api/follow-ups?scope=${scope}`);
    const d = await r.json();
    setItems(d.items || []);
    setLoading(false);
  }, [scope]);

  useEffect(() => { load(); }, [load]);

  async function toggle(id: string, completed: boolean) {
    const r = await fetch(`/api/follow-ups/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ completed }) });
    if (r.ok) { toast.success(completed ? "Marked done" : "Reopened"); load(); }
  }
  async function del(id: string) {
    if (!confirm("Delete this follow-up?")) return;
    const r = await fetch(`/api/follow-ups/${id}`, { method: "DELETE" });
    if (r.ok) { toast.success("Deleted"); load(); }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Follow-ups</h1>
          <p className="text-sm text-muted-foreground">Daily reminders sent automatically via email.</p>
        </div>
        <div className="flex gap-1 rounded-md border p-1">
          <Button variant={scope === "upcoming" ? "default" : "ghost"} size="sm" onClick={() => setScope("upcoming")}>Upcoming</Button>
          <Button variant={scope === "all" ? "default" : "ghost"} size="sm" onClick={() => setScope("all")}>All</Button>
        </div>
      </div>
      <div className="text-xs text-muted-foreground">{loading ? "Loading…" : `${items.length} follow-up${items.length === 1 ? "" : "s"}`}</div>
      <div className="space-y-2">
        {items.map((f) => {
          const overdue = !f.completedAt && new Date(f.dueAt) < new Date();
          return (
            <Card key={f.id}><CardContent className="p-4 flex flex-wrap items-center gap-3 justify-between">
              <div className="min-w-0 flex-1">
                <Link href={`/leads/${f.lead.id}`} className="font-medium hover:text-primary">{f.lead.businessName}</Link>
                <div className="text-xs text-muted-foreground">{formatDateTime(f.dueAt)} · {f.user.name}</div>
                {f.notes && <div className="text-xs mt-1">{f.notes}</div>}
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={f.completedAt ? "success" : overdue ? "destructive" : "warning"}>{f.completedAt ? "Done" : overdue ? "Overdue" : "Pending"}</Badge>
                <a href={`tel:${f.lead.phone}`} className="inline-flex items-center justify-center h-9 w-9 rounded-md bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-400"><Phone className="h-4 w-4" /></a>
                <Button variant="ghost" size="sm" onClick={() => toggle(f.id, !f.completedAt)}><Check className="h-4 w-4" /></Button>
                <Button variant="ghost" size="sm" onClick={() => del(f.id)} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
              </div>
            </CardContent></Card>
          );
        })}
        {!loading && items.length === 0 && <Card><CardContent className="p-10 text-center text-sm text-muted-foreground">No follow-ups scheduled.</CardContent></Card>}
      </div>
    </div>
  );
}
