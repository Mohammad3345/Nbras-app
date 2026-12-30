/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { lessonProgress, savedItems } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { SUBJECTS, lessonCount } from "@/data/curriculum";
import { SavedList } from "@/components/SavedList";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "حسابي", robots: { index: false } };

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [items, progress] = await Promise.all([
    db.select().from(savedItems).where(eq(savedItems.userId, user.id)).orderBy(desc(savedItems.createdAt)).limit(100),
    db.select().from(lessonProgress).where(eq(lessonProgress.userId, user.id)),
  ]);
  const doneSet = new Set(progress.map((p) => p.lessonId));

  const perSubject = SUBJECTS.map((s) => {
    const total = lessonCount(s);
    const done = s.units.reduce((n, u) => n + u.lessons.filter((l) => doneSet.has(l.id)).length, 0);
    return { s, total, done };
  }).filter((x) => x.done > 0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex flex-wrap items-center gap-4 rounded-3xl border border-indigo-100 bg-white p-6">
        {user.picture ? (
          <img src={user.picture} alt="" referrerPolicy="no-referrer" className="h-16 w-16 rounded-full" />
        ) : (
          <span className="grid h-16 w-16 place-items-center rounded-full bg-indigo-600 text-2xl font-black text-white">{user.name.slice(0, 1)}</span>
        )}
        <div className="flex-1">
          <h1 className="text-2xl font-black text-indigo-950">أهلًا {user.name} 👋</h1>
          <p className="text-sm text-slate-500" dir="ltr">{user.email}</p>
        </div>
        <form action="/api/auth/logout" method="post">
          <button className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-200">تسجيل الخروج</button>
        </form>
      </div>

      <section className="mt-8">
        <h2 className="mb-3 text-xl font-black text-indigo-950">📈 تقدّمك</h2>
        {perSubject.length === 0 ? (
          <p className="rounded-xl border border-dashed border-indigo-200 bg-white p-6 text-center text-slate-500">
            لم تُنجز دروسًا بعد. افتح مادة وضع علامة ✓ أمام الدروس التي أنهيتها.{" "}
            <Link href="/grades/bac2" className="font-bold text-indigo-700 underline">ابدأ الآن</Link>
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {perSubject.map(({ s, total, done }) => (
              <Link key={s.id} href={`/subjects/${s.id}`} className="card-lift rounded-xl border border-indigo-100 bg-white p-4">
                <div className="flex justify-between text-sm font-extrabold">
                  <span>{s.icon} {s.name}</span>
                  <span className="text-indigo-700">{done}/{total}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-indigo-50">
                  <div className="h-full rounded-full bg-indigo-600" style={{ width: `${Math.round((done / total) * 100)}%` }} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-xl font-black text-indigo-950">💾 محفوظاتي</h2>
        <SavedList initial={items.map((i) => ({ id: i.id, kind: i.kind, title: i.title, content: i.content, createdAt: i.createdAt.toISOString() }))} />
      </section>
    </div>
  );
}
