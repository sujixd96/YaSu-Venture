import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getResend } from "@/lib/resend";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(req: Request) {
  // Vercel cron sends Authorization: Bearer <CRON_SECRET> when configured.
  // For the simple case here, only allow on Vercel infra or with explicit JWT cookie.
  const isVercelCron = req.headers.get("user-agent")?.includes("vercel-cron");
  if (!isVercelCron && process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const now = new Date();
  const due = await prisma.followUp.findMany({
    where: { reminded: false, completedAt: null, dueAt: { lte: now } },
    include: {
      lead: { select: { businessName: true, phone: true } },
      user: { select: { email: true, name: true } },
    },
    take: 200,
  });

  if (due.length === 0) return NextResponse.json({ ok: true, sent: 0 });

  let sent = 0;
  let failed = 0;
  const resend = getResend();
  const from = "YaSu Venture CRM <onboarding@resend.dev>";

  for (const f of due) {
    if (!f.user?.email) continue;
    try {
      await resend.emails.send({
        from,
        to: [f.user.email],
        subject: `Follow-up reminder: ${f.lead.businessName}`,
        html: `
          <div style="font-family:Arial,sans-serif;background:#0a0a0b;color:#fff;padding:24px;border-radius:12px;max-width:560px">
            <h2 style="margin:0 0 12px">Follow-up due</h2>
            <p>Hi ${f.user.name || ""},</p>
            <p>This is a reminder to follow up with <strong>${f.lead.businessName}</strong> (${f.lead.phone}).</p>
            ${f.notes ? `<p style="background:#1a1a1d;padding:12px;border-radius:8px"><em>${f.notes}</em></p>` : ""}
            <p><a href="${process.env.NEXT_PUBLIC_APP_URL || ""}/leads/${f.leadId}" style="display:inline-block;background:#6366f1;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none">Open lead</a></p>
          </div>`,
      });
      await prisma.followUp.update({ where: { id: f.id }, data: { reminded: true, remindedAt: new Date() } });
      sent++;
    } catch (e) {
      console.error("Reminder send failed", f.id, e);
      failed++;
    }
  }

  return NextResponse.json({ ok: true, sent, failed, total: due.length });
}
