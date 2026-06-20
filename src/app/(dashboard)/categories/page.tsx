import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CategoriesAdmin } from "@/components/categories/categories-admin";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const me = await getCurrentUser();
  const items = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { leads: true } } },
  });
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Categories</h1>
          <p className="text-sm text-muted-foreground">Organize leads by business type.</p>
        </div>
        {me?.role === "ADMIN" && <CategoriesAdmin />}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {items.map((c) => (
          <Link key={c.id} href={`/categories/${c.id}`}>
            <Card className="hover:border-primary/40 transition-colors h-full">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <div className="font-medium">{c.name}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{c._count.leads} leads</div>
                </div>
                {c.isCustom && <Badge variant="outline">Custom</Badge>}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
