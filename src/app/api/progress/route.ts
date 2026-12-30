import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { lessonProgress } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ loggedIn: false, done: [] });
  const rows = await db.select().from(lessonProgress).where(eq(lessonProgress.userId, user.id));
  return NextResponse.json({ loggedIn: true, done: rows.map((r) => r.lessonId) });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مسجّل" }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { lessonId?: string; done?: boolean };
  if (!body.lessonId || typeof body.lessonId !== "string" || body.lessonId.length > 120) {
    return NextResponse.json({ error: "lessonId مطلوب" }, { status: 400 });
  }
  if (body.done) {
    await db.insert(lessonProgress).values({ userId: user.id, lessonId: body.lessonId }).onConflictDoNothing();
  } else {
    await db
      .delete(lessonProgress)
      .where(and(eq(lessonProgress.userId, user.id), eq(lessonProgress.lessonId, body.lessonId)));
  }
  return NextResponse.json({ ok: true });
}
