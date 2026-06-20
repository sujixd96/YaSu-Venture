"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Phone, MessageCircle, Globe, MapPin, Trash2, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { STATUS_LABELS, STATUS_VARIANT } from "./constants";
import { formatDateTime, formatCurrency } from "@/lib/utils";
import { ProjectDialog } from "../projects/project-dialog";

type LeadStatus = keyof typeof STATUS_LABELS;
type Lead = {
  id: string; businessName: string; ownerName: string | null; phone: string;
  whatsappLink: string | null; website: string | null; address: string | null;
  googleReviews: number; googleReviewUrl: string | null;
  status: LeadStatus; leadScore: number;
  category: { name: string };
  assignedUser: { id: string; name: string } | null;
  notes: { id: string; text: string; createdAt: string; user: { name: string } }[];
  followUps: { id: string; dueAt: string; completedAt: string | null; notes: string | null; user: { name: string } }[];
  project: { id: string; projectName: string; totalAmount: string; advancePaid: string; progress: number; status: string } | null;
  activityLogs: { id: string; action: string; createdAt: string; user: { name: string } | null; meta: unknown }[];
};

export function LeadDetailClient({ lead, users }: { lead: Lead; users: { id: string; name: string }[] }) {
  const router = useRouter();
  const [noteText, setNoteText] = useState("");
  const [followDate, setFollowDate] = useState("");
  const [followNotes, setFollowNotes] = useState("");
  const [showProject, setShowProject] = useState(false);

  async function addNote() {
    if (!noteText.trim()) return;
    const r = await fetch("/api/notes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ leadId: lead.id, text: noteText }) });
    if (r.ok) { toast.success("Note added"); setNoteText(""); router.refresh(); }
    else toast.error("Failed");
  }

  async function addFollowUp() {
    if (!followDate) return toast.error("Pick a date");
    const r = await fetch("/api/follow-ups", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ leadId: lead.id, dueAt: new Date(followDate).toISOString(), notes: followNotes }) });
    if (r.ok) { toast.success("Follow-up scheduled"); setFollowDate(""); setFollowNotes(""); router.refresh(); }
    else toast.error("Failed");
  }

  async function changeStatus(s: string) {
    const r = await fetch(`/api/leads/${lead.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: s }) });
    if (r.ok) {
      toast.success("Status updated");
      if (s === "CLOSED" && !lead.project) setShowProject(true);
      router.refresh();
    }
  }

  async function assign(uid: string) {
    const r = await fetch(`/api/leads/${lead.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ assignedUserId: uid === "__none__" ? null : uid }) });
    if (r.ok) { toast.success("Assigned"); router.refresh(); }
  }

  async function del() {
    if (!confirm("Delete this lead permanently?")) return;
    const r = await fetch(`/api/leads/${lead.id}`, { method: "DELETE" });
    if (r.ok) { toast.success("Deleted"); router.push("/leads"); }
    else toast.error("Failed (admin only)");
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Link href="/leads" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1"><ArrowLeft className="h-4 w-4" /> Back to leads</Link>
        <Button variant="ghost" size="sm" onClick={del} className="text-destructive"><Trash2 className="h-4 w-4" /> Delete</Button>
      </div>

      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold">{lead.businessName}</h1>
              <div className="text-sm text-muted-foreground">{lead.category.name} {lead.ownerName ? `· ${lead.ownerName}` : ""}</div>
            </div>
            <Badge variant={STATUS_VARIANT[lead.status]}>{STATUS_LABELS[lead.status]}</Badge>
          </div>
          {lead.address && <div className="text-sm text-muted-foreground flex items-start gap-1.5"><MapPin className="h-4 w-4 mt-0.5" />{lead.address}</div>}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            <a href={`tel:${lead.phone}`} className="inline-flex items-center justify-center gap-2 text-sm rounded-md bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-400 h-10"><Phone className="h-4 w-4" /> Call</a>
            <a href={lead.whatsappLink || `https://wa.me/${lead.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 text-sm rounded-md bg-green-600/15 hover:bg-green-600/25 text-green-400 h-10"><MessageCircle className="h-4 w-4" /> WhatsApp</a>
            <a href={lead.googleReviewUrl || "#"} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center justify-center gap-2 text-sm rounded-md h-10 ${lead.googleReviewUrl ? "bg-sky-600/15 hover:bg-sky-600/25 text-sky-400" : "bg-muted/30 text-muted-foreground pointer-events-none"}`}><MapPin className="h-4 w-4" /> Google</a>
            <a href={lead.website || "#"} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center justify-center gap-2 text-sm rounded-md h-10 ${lead.website ? "bg-violet-600/15 hover:bg-violet-600/25 text-violet-400" : "bg-muted/30 text-muted-foreground pointer-events-none"}`}><Globe className="h-4 w-4" /> Website</a>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <Label>Status</Label>
              <Select value={lead.status} onValueChange={changeStatus}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{Object.entries(STATUS_LABELS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>Assigned to</Label>
              <Select value={lead.assignedUser?.id || "__none__"} onValueChange={assign}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">Unassigned</SelectItem>
                  {users.map((u) => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              {lead.status === "CLOSED" && !lead.project && (
                <Button onClick={() => setShowProject(true)} className="w-full"><Plus className="h-4 w-4" /> Create project</Button>
              )}
              {lead.project && (
                <Link href={`/projects/${lead.project.id}`} className="w-full">
                  <Button variant="outline" className="w-full">View project · {formatCurrency(lead.project.totalAmount)}</Button>
                </Link>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle>Notes</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-2">
              <Textarea placeholder="Add a note…" value={noteText} onChange={(e) => setNoteText(e.target.value)} className="min-h-[60px]" />
            </div>
            <Button onClick={addNote} disabled={!noteText.trim()} size="sm">Add note</Button>
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {lead.notes.length === 0 && <div className="text-sm text-muted-foreground">No notes yet.</div>}
              {lead.notes.map((n) => (
                <div key={n.id} className="rounded-md border bg-card/40 p-3">
                  <div className="text-sm whitespace-pre-wrap">{n.text}</div>
                  <div className="text-xs text-muted-foreground mt-1.5">{n.user.name} · {formatDateTime(n.createdAt)}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Follow-ups</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Input type="datetime-local" value={followDate} onChange={(e) => setFollowDate(e.target.value)} />
              <Button onClick={addFollowUp} size="sm">Schedule</Button>
            </div>
            <Textarea placeholder="Optional notes" value={followNotes} onChange={(e) => setFollowNotes(e.target.value)} className="min-h-[60px]" />
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {lead.followUps.length === 0 && <div className="text-sm text-muted-foreground">No follow-ups scheduled.</div>}
              {lead.followUps.map((f) => (
                <div key={f.id} className="rounded-md border bg-card/40 p-3 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium">{formatDateTime(f.dueAt)}</div>
                    {f.notes && <div className="text-xs text-muted-foreground">{f.notes}</div>}
                    <div className="text-xs text-muted-foreground">{f.user.name}</div>
                  </div>
                  <Badge variant={f.completedAt ? "success" : "warning"}>{f.completedAt ? "Done" : "Pending"}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Activity</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-1.5">
            {lead.activityLogs.length === 0 && <div className="text-sm text-muted-foreground">No activity yet.</div>}
            {lead.activityLogs.map((a) => (
              <div key={a.id} className="flex items-center justify-between text-xs border-b border-border/40 py-1.5">
                <div><span className="text-foreground font-medium">{a.action}</span> {a.user && <span className="text-muted-foreground">· {a.user.name}</span>}</div>
                <div className="text-muted-foreground">{formatDateTime(a.createdAt)}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <ProjectDialog
        open={showProject}
        onOpenChange={setShowProject}
        leadId={lead.id}
        defaultClient={lead.ownerName || lead.businessName}
        onSaved={() => { toast.success("Project created"); router.refresh(); }}
      />
    </div>
  );
}
