import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ArrowLeft } from "lucide-react";
import { CategoryDetailClient } from "@/components/categories/category-detail-client";

export const dynamic = "force-dynamic";

export default async function CategoryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [category, users, categories] = await Promise.all([
    prisma.category.findUnique({ where: { id }, include: { _count: { select: { leads: true } } } }),
    prisma.user.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, email: true } }),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!category) notFound();
  return (
    <div className="space-y-4">
      <Link href="/categories" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1">
        <ArrowLeft className="h-4 w-4" /> Back to categories
      </Link>
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{category.name}</h1>
          <p className="text-sm text-muted-foreground">{category._count.leads} leads</p>
        </div>
      </div>
      <CategoryDetailClient categoryId={category.id} users={users} categories={categories} />
    </div>
  );
}
