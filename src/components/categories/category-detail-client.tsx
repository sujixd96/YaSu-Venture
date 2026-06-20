"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Upload, Plus, Phone, MessageCircle, Globe, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UploadLeadsDialog } from "./upload-leads-dialog";
import { LeadFormDialog } from "@/components/leads/lead-form-dialog";
import { STATUS_LABELS, STATUS_VARIANT } from "@/components/leads/constants";

type Cat = { id: string; name: string };
type Usr = { id: string; name: string; email: string };
type Lead = {
  id: string; businessName: string; phone: string; whatsappLink: string | null;
  website: string | null; address: string | null; googleReviewUrl: string | null;
  status: keyof typeof STATUS_LABELS; category: { name: string };
};

export function CategoryDetailClient({ categoryId, users, categories }: { categoryId: string; users: Usr[]; categories: Cat[] }) {
  const [items, setItems] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [openCreate, setOpenCreate] = useState(false);
  const [openUpload, setOpenUpload] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const r = await fetch(`/api/leads?category=${categoryId}&take=200`);
    const d = await r.json();
    setItems(d.items || []);
    setLoading(false);
  }, [categoryId]);

  useEffect(() => { load(); }, [load]);

  return (
    <>
      <div className="flex gap-2 flex-wrap">
        <Button onClick={() => setOpenCreate(true)}><Plus className="h-4 w-4" /> New lead</Button>
        <Button variant="outline" onClick={() => setOpenUpload(true)}><Upload className="h-4 w-4" /> Upload leads</Button>
      </div>
      <div className="text-xs text-muted-foreground">{loading ? "Loading…" : `${items.length} leads`}</div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {items.map((l) => (
          <Card key={l.id} className="hover:border-primary/40 transition-colors">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <Link href={`/leads/${l.id}`} className="font-semibold hover:text-primary truncate">{l.businessName}</Link>
                <Badge variant={STATUS_VARIANT[l.status]}>{STATUS_LABELS[l.status]}</Badge>
              </div>
              {l.address && <div className="text-xs text-muted-foreground line-clamp-2 flex items-start gap-1.5"><MapPin className="h-3 w-3 mt-0.5 shrink-0" />{l.address}</div>}
              <div className="grid grid-cols-4 gap-1.5">
                <a href={`tel:${l.phone}`} className="inline-flex items-center justify-center text-xs rounded-md bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-400 h-9"><Phone className="h-3.5 w-3.5" /></a>
                <a href={l.whatsappLink || `https://wa.me/${l.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center text-xs rounded-md bg-green-600/15 hover:bg-green-600/25 text-green-400 h-9"><MessageCircle className="h-3.5 w-3.5" /></a>
                <a href={l.googleReviewUrl || "#"} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center justify-center text-xs rounded-md h-9 ${l.googleReviewUrl ? "bg-sky-600/15 hover:bg-sky-600/25 text-sky-400" : "bg-muted/30 text-muted-foreground pointer-events-none"}`}><MapPin className="h-3.5 w-3.5" /></a>
                <a href={l.website || "#"} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center justify-center text-xs rounded-md h-9 ${l.website ? "bg-violet-600/15 hover:bg-violet-600/25 text-violet-400" : "bg-muted/30 text-muted-foreground pointer-events-none"}`}><Globe className="h-3.5 w-3.5" /></a>
              </div>
            </CardContent>
          </Card>
        ))}
        {!loading && items.length === 0 && (
          <Card className="md:col-span-2 xl:col-span-3"><CardContent className="p-10 text-center text-sm text-muted-foreground">No leads in this category. Add one or upload a file.</CardContent></Card>
        )}
      </div>

      <LeadFormDialog open={openCreate} onOpenChange={setOpenCreate} categories={categories} users={users} defaultCategoryId={categoryId} onSaved={() => { toast.success("Lead created"); load(); }} />
      <UploadLeadsDialog open={openUpload} onOpenChange={setOpenUpload} categoryId={categoryId} onDone={load} />
    </>
  );
}
