import { prisma } from "./prisma";

export async function logActivity(opts: {
  userId?: string | null;
  leadId?: string | null;
  projectId?: string | null;
  action: string;
  meta?: Record<string, unknown>;
}) {
  try {
    await prisma.activityLog.create({
      data: {
        userId: opts.userId ?? null,
        leadId: opts.leadId ?? null,
        projectId: opts.projectId ?? null,
        action: opts.action,
        meta: (opts.meta as object) ?? undefined,
      },
    });
  } catch (e) {
    console.error("activity log failed", e);
  }
}
