"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Phone, MessageCircle, Globe, MapPin, Plus, Search, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LeadFormDialog } from "./lead-form-dialog";
import { STATUS_LABELS, STATUS_VARIANT } from "./constants";

type Cat = { id: string; name: string };
type Usr = { id: string; name: string; email: string };

type Lead = {
  id: string; businessName: string; ownerName: string | null; phone: string;
  whatsappLink: string | null; website: string | null; address: string | null;
  googleReviews: number; googleReviewUrl: string | null;
  status: keyof typeof STATUS_LABELS; leadScore: number;
  category: { name: string }; assignedUser: { name: string } | null;
  _count: { notes: number; followUps: number };
};

export function LeadsClient({ categories, users }: { categories: Cat[]; users: Usr[] }) {
  const [items, setItems] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("__all__");
  const [status, setStatus] = useState("__all__");
  const [assigned, setAssigned] = useState("__all__");
  const [openCreate, setOpenCreate] = useState(false);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (category !== "__all__") sp.set("category", category);
    if (status !== "__all__") sp.set("status", status);
    if (assigned !== "__all__") sp.set("assigned", assigned);
    const r = await fetch(`/api/leads?${sp.toString()}`);
    const data = await r.json();
    setItems(data.items || []);
    setTotal(data.total || 0);
    setLoading(false);
  }, [q, category, status, assigned]);

  useEffect(() => {
    const t = setTimeout(fetchLeads, 250);
    return () => clearTimeout(t);
  }, [fetchLeads]);

  return (
    <>
      <Card>
        <CardContent className="p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search name, phone, website..." value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
          </div>
          <div className="md:col-span-2">
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">All categories</SelectItem>
                {categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="md:col-span-2">
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">All statuses</SelectItem>
                {Object.entries(STATUS_LABELS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="md:col-span-2">
            <Select value={assigned} onValueChange={setAssigned}>
              <SelectTrigger><SelectValue placeholder="Assigned" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">Anyone</SelectItem>
                {users.map((u) => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="md:col-span-2 flex gap-2">
            <Button onClick={() => setOpenCreate(true)} className="w-full"><Plus className="h-4 w-4" /> New lead</Button>
          </div>
        </CardContent>
      </Card>

      <div className="text-xs text-muted-foreground">{loading ? "Loading…" : `${total} lead${total === 1 ? "" : "s"}`}</div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {items.map((l) => (
          <Card key={l.id} className="hover:border-primary/40 transition-colors">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Link href={`/leads/${l.id}`} className="font-semibold hover:text-primary truncate block">{l.businessName}</Link>
                  <div className="text-xs text-muted-foreground truncate">{l.category.name} {l.ownerName ? `· ${l.ownerName}` : ""}</div>
                </div>
                <Badge variant={STATUS_VARIANT[l.status]}>{STATUS_LABELS[l.status]}</Badge>
              </div>
              {l.address && (<div className="text-xs text-muted-foreground flex items-start gap-1.5"><MapPin className="h-3 w-3 mt-0.5 shrink-0" /><span className="line-clamp-2">{l.address}</span></div>)}
              <div className="flex items-center gap-2 text-xs">
                {l.googleReviews > 0 && (<span className="flex items-center gap-1 text-amber-400"><Star className="h-3 w-3 fill-amber-400" />{l.googleReviews.toLocaleString()}</span>)}
                <span className="text-muted-foreground">· {l._count.notes} notes · {l._count.followUps} follow-ups</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 pt-1">
                <a href={`tel:${l.phone}`} className="inline-flex items-center justify-center gap-1 text-xs rounded-md bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-400 h-9 transition-colors" title={l.phone}><Phone className="h-3.5 w-3.5" /></a>
                <a href={l.whatsappLink || `https://wa.me/${l.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-1 text-xs rounded-md bg-green-600/15 hover:bg-green-600/25 text-green-400 h-9 transition-colors"><MessageCircle className="h-3.5 w-3.5" /></a>
                <a href={l.googleReviewUrl || "#"} target="_blank" rel="noopener noreferrer" aria-disabled={!l.googleReviewUrl} className={`inline-flex items-center justify-center gap-1 text-xs rounded-md h-9 transition-colors ${l.googleReviewUrl ? "bg-sky-600/15 hover:bg-sky-600/25 text-sky-400" : "bg-muted/30 text-muted-foreground pointer-events-none"}`}><MapPin className="h-3.5 w-3.5" /></a>
                <a href={l.website || "#"} target="_blank" rel="noopener noreferrer" aria-disabled={!l.website} className={`inline-flex items-center justify-center gap-1 text-xs rounded-md h-9 transition-colors ${l.website ? "bg-violet-600/15 hover:bg-violet-600/25 text-violet-400" : "bg-muted/30 text-muted-foreground pointer-events-none"}`}><Globe className="h-3.5 w-3.5" /></a>
              </div>
            </CardContent>
          </Card>
        ))}
        {!loading && items.length === 0 && (
          <Card className="md:col-span-2 xl:col-span-3"><CardContent className="p-10 text-center text-sm text-muted-foreground">No leads found. Try adjusting your filters or add your first lead.</CardContent></Card>
        )}
      </div>

      <LeadFormDialog
        open={openCreate}
        onOpenChange={setOpenCreate}
        categories={categories}
        users={users}
        onSaved={() => { toast.success("Lead created"); fetchLeads(); }}
      />
    </>
  );
}
