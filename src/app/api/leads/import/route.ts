import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import Papa from "papaparse";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { importArraySchema, statusMap } from "@/lib/validators";
import { logActivity } from "@/lib/activity";

export const runtime = "nodejs";
export const maxDuration = 60;

type RawRow = Record<string, unknown>;

function normalizeRow(r: RawRow): RawRow {
  const out: RawRow = {};
  for (const [k, v] of Object.entries(r)) {
    out[k.trim().toLowerCase().replace(/\s+/g, "_")] = v;
  }
  return out;
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const ct = req.headers.get("content-type") || "";
  let rows: RawRow[] = [];

  try {
    if (ct.includes("application/json")) {
      const body = await req.json();
      if (!Array.isArray(body)) return NextResponse.json({ error: "JSON must be an array of leads" }, { status: 400 });
      rows = body;
    } else if (ct.includes("multipart/form-data")) {
      const form = await req.formData();
      const file = form.get("file") as File | null;
      const fallbackCategoryId = (form.get("categoryId") as string) || "";
      if (!file) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
      const name = file.name.toLowerCase();
      const buf = Buffer.from(await file.arrayBuffer());
      if (name.endsWith(".json")) {
        const parsed = JSON.parse(buf.toString("utf8"));
        if (!Array.isArray(parsed)) return NextResponse.json({ error: "JSON must be an array of leads" }, { status: 400 });
        rows = parsed;
      } else if (name.endsWith(".csv")) {
        const text = buf.toString("utf8");
        const r = Papa.parse(text, { header: true, skipEmptyLines: true });
        rows = (r.data as RawRow[]).map(normalizeRow);
      } else if (name.endsWith(".xlsx") || name.endsWith(".xls")) {
        const wb = XLSX.read(buf, { type: "buffer" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        rows = (XLSX.utils.sheet_to_json(ws) as RawRow[]).map(normalizeRow);
      } else {
        return NextResponse.json({ error: "Unsupported format. Use JSON, CSV, or XLSX." }, { status: 400 });
      }
      if (fallbackCategoryId) rows = rows.map((r) => ({ ...r, category_id: r.category_id || fallbackCategoryId }));
    } else {
      return NextResponse.json({ error: "Unsupported content-type" }, { status: 400 });
    }
  } catch (e) {
    return NextResponse.json({ error: "Failed to parse upload", detail: String(e) }, { status: 400 });
  }

  const parsed = importArraySchema.safeParse(rows);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid lead structure", issues: parsed.error.flatten() }, { status: 400 });
  }

  // Validate categories exist
  const categoryIds = Array.from(new Set(parsed.data.map((r) => r.category_id)));
  const cats = await prisma.category.findMany({ where: { id: { in: categoryIds } } });
  const validCatIds = new Set(cats.map((c) => c.id));
  const missing = categoryIds.filter((c) => !validCatIds.has(c));
  if (missing.length) return NextResponse.json({ error: "Unknown category_id(s)", missing }, { status: 400 });

  const data = parsed.data.map((r) => ({
    businessName: r.name,
    phone: r.phone,
    whatsappLink: r.whatsapp || null,
    googleReviews: r.google_reviews || 0,
    googleReviewUrl: r.google_review_url || null,
    address: r.address || null,
    website: r.website || null,
    categoryId: r.category_id,
    status: statusMap[(r.status || "new").toString().toLowerCase().trim()] || "NEW",
  }));

  const created = await prisma.lead.createMany({ data, skipDuplicates: false });
  await logActivity({ userId: user.id, action: "leads.imported", meta: { count: created.count } });
  return NextResponse.json({ ok: true, imported: created.count });
}
