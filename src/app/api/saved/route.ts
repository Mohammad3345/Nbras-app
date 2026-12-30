import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { savedItems } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });
  const rows = await db
    .select()
    .from(savedItems)
    .where(eq(savedItems.userId, user.id))
    .orderBy(desc(savedItems.createdAt))
    .limit(100);
  return NextResponse.json({ items: rows });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "سجّل الدخول بجوجل لحفظ النتائج." }, { status: 401 });
  const b = (await req.json().catch(() => ({}))) as {
    kind?: string;
    title?: string;
    gradeId?: string;
    subjectId?: string;
    content?: string;
  };
  if (!b.kind || !["summary", "exam", "answer"].includes(b.kind) || !b.title || !b.content) {
    return NextResponse.json({ error: "بيانات ناقصة" }, { status: 400 });
  }
  const inserted = await db
    .insert(savedItems)
    .values({
      userId: user.id,
      kind: b.kind,
      title: b.title.slice(0, 200),
      gradeId: b.gradeId?.slice(0, 20) ?? null,
      subjectId: b.subjectId?.slice(0, 60) ?? null,
      content: b.content.slice(0, 60000),
    })
    .returning({ id: savedItems.id });
  return NextResponse.json({ ok: true, id: inserted[0].id });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });
  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!Number.isInteger(id)) return NextResponse.json({ error: "id غير صالح" }, { status: 400 });
  await db.delete(savedItems).where(and(eq(savedItems.id, id), eq(savedItems.userId, user.id)));
  return NextResponse.json({ ok: true });
}
