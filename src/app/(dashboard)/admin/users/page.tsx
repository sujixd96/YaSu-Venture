import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { UsersAdmin } from "@/components/admin/users-admin";

export const dynamic = "force-dynamic";

export default async function UsersAdminPage() {
  await requireAdmin();
  const users = await prisma.user.findMany({
    select: { id: true, email: true, name: true, role: true, createdAt: true, _count: { select: { leads: true } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
        <p className="text-sm text-muted-foreground">Manage team members and roles.</p>
      </div>
      <UsersAdmin initial={JSON.parse(JSON.stringify(users))} />
    </div>
  );
}
