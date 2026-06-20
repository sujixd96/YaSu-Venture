"use client";

import { useState } from "react";
import { toast } from "sonner";
import { FileJson, FileSpreadsheet } from "lucide-react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function UploadLeadsDialog({
  open, onOpenChange, categoryId, onDone,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  categoryId: string;
  onDone: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  async function submit() {
    if (!file) return toast.error("Choose a file first");
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("categoryId", categoryId);
      const r = await fetch("/api/leads/import", { method: "POST", body: fd });
      const d = await r.json();
      if (!r.ok) {
        const detail = d.issues ? JSON.stringify(d.issues) : (d.detail || "");
        throw new Error(`${d.error || "Upload failed"}${detail ? ` — ${detail}` : ""}`);
      }
      toast.success(`Imported ${d.imported} leads`);
      onOpenChange(false);
      setFile(null);
      onDone();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload leads</DialogTitle>
          <DialogDescription>JSON, CSV, or XLSX. Invalid structure is rejected.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <Input type="file" accept=".json,.csv,.xlsx,.xls" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          <div className="rounded-md border bg-card/40 p-3 text-xs space-y-2">
            <div className="font-medium flex items-center gap-1.5"><FileJson className="h-3.5 w-3.5" /> Expected JSON shape</div>
            <pre className="text-[10px] leading-relaxed overflow-x-auto text-muted-foreground">{`[
  {
    "name": "Business Name",
    "category_id": "<id or leave blank if uploading from a category page>",
    "phone": "+91...",
    "whatsapp": "https://wa.me/91...",
    "google_reviews": 1234,
    "google_review_url": "https://maps.google.com/...",
    "address": "",
    "website": "https://...",
    "status": "new"
  }
]`}</pre>
            <div className="flex items-center gap-1.5 text-muted-foreground"><FileSpreadsheet className="h-3.5 w-3.5" /> CSV/XLSX must use the same column names.</div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={uploading || !file}>{uploading ? "Uploading…" : "Upload"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
