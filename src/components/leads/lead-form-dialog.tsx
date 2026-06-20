"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { STATUS_LABELS } from "./constants";

type Cat = { id: string; name: string };
type Usr = { id: string; name: string };

export function LeadFormDialog({
  open, onOpenChange, categories, users, onSaved, defaultCategoryId,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  categories: Cat[];
  users: Usr[];
  onSaved: () => void;
  defaultCategoryId?: string;
}) {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    businessName: "", ownerName: "", phone: "+91", whatsappLink: "",
    googleReviews: 0, googleReviewUrl: "", address: "", website: "",
    categoryId: defaultCategoryId || categories[0]?.id || "",
    leadScore: 0, status: "NEW", assignedUserId: "__none__",
  });

  function set<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit() {
    if (!form.businessName || !form.phone || !form.categoryId) {
      toast.error("Business name, phone, and category are required");
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, assignedUserId: form.assignedUserId === "__none__" ? null : form.assignedUserId };
      const r = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Failed");
      onSaved();
      onOpenChange(false);
      setForm({ ...form, businessName: "", ownerName: "", phone: "+91", whatsappLink: "", googleReviews: 0, googleReviewUrl: "", address: "", website: "" });
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>New lead</DialogTitle></DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="md:col-span-2"><Label>Business name *</Label><Input value={form.businessName} onChange={(e) => set("businessName", e.target.value)} /></div>
          <div><Label>Owner name</Label><Input value={form.ownerName} onChange={(e) => set("ownerName", e.target.value)} /></div>
          <div><Label>Phone *</Label><Input value={form.phone} onChange={(e) => set("phone", e.target.value)} /></div>
          <div><Label>WhatsApp link</Label><Input placeholder="https://wa.me/91..." value={form.whatsappLink} onChange={(e) => set("whatsappLink", e.target.value)} /></div>
          <div><Label>Website</Label><Input placeholder="https://" value={form.website} onChange={(e) => set("website", e.target.value)} /></div>
          <div><Label>Google review URL</Label><Input value={form.googleReviewUrl} onChange={(e) => set("googleReviewUrl", e.target.value)} /></div>
          <div><Label>Google reviews count</Label><Input type="number" value={form.googleReviews} onChange={(e) => set("googleReviews", parseInt(e.target.value) || 0)} /></div>
          <div className="md:col-span-2"><Label>Address</Label><Textarea value={form.address} onChange={(e) => set("address", e.target.value)} /></div>
          <div>
            <Label>Category *</Label>
            <Select value={form.categoryId} onValueChange={(v) => set("categoryId", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label>Status</Label>
            <Select value={form.status} onValueChange={(v) => set("status", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{Object.entries(STATUS_LABELS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label>Lead score (0–100)</Label>
            <Input type="number" min={0} max={100} value={form.leadScore} onChange={(e) => set("leadScore", parseInt(e.target.value) || 0)} />
          </div>
          <div>
            <Label>Assigned to</Label>
            <Select value={form.assignedUserId} onValueChange={(v) => set("assignedUserId", v)}>
              <SelectTrigger><SelectValue placeholder="Unassigned" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">Unassigned</SelectItem>
                {users.map((u) => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={saving}>{saving ? "Saving…" : "Create lead"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
