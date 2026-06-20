"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function ProjectDialog({
  open, onOpenChange, leadId, defaultClient, onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  leadId: string;
  defaultClient: string;
  onSaved: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    clientName: defaultClient, projectName: "", totalAmount: 0,
    advancePaid: 0, deliveryDate: "", progress: 0, status: "ACTIVE",
  });

  async function submit() {
    if (!form.clientName || !form.projectName || form.totalAmount <= 0) {
      toast.error("Client name, project name, and total amount required");
      return;
    }
    setSaving(true);
    try {
      const r = await fetch("/api/projects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, leadId, deliveryDate: form.deliveryDate || null }) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Failed");
      onSaved();
      onOpenChange(false);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>Create project</DialogTitle></DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="md:col-span-2"><Label>Client name *</Label><Input value={form.clientName} onChange={(e) => setForm({ ...form, clientName: e.target.value })} /></div>
          <div className="md:col-span-2"><Label>Project name *</Label><Input value={form.projectName} onChange={(e) => setForm({ ...form, projectName: e.target.value })} /></div>
          <div><Label>Total amount *</Label><Input type="number" min={0} value={form.totalAmount} onChange={(e) => setForm({ ...form, totalAmount: parseFloat(e.target.value) || 0 })} /></div>
          <div><Label>Advance paid</Label><Input type="number" min={0} value={form.advancePaid} onChange={(e) => setForm({ ...form, advancePaid: parseFloat(e.target.value) || 0 })} /></div>
          <div><Label>Delivery date</Label><Input type="date" value={form.deliveryDate} onChange={(e) => setForm({ ...form, deliveryDate: e.target.value })} /></div>
          <div>
            <Label>Progress</Label>
            <Select value={String(form.progress)} onValueChange={(v) => setForm({ ...form, progress: parseInt(v) })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{[0, 25, 50, 75, 100].map((n) => <SelectItem key={n} value={String(n)}>{n}%</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="md:col-span-2">
            <Label>Status</Label>
            <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="ON_HOLD">On hold</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={saving}>{saving ? "Creating…" : "Create project"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
