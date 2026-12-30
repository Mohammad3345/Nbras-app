import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { GRADE_SHORT, getGrade, getSubject, lessonCount } from "@/data/curriculum";
import { FREE_SOURCES, publisherLinks, teachersFor } from "@/data/teachers";
import { Avatar } from "@/components/Avatar";
import { LessonList } from "@/components/LessonList";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const s = getSubject(id);
  if (!s) return { title: "المادة" };
  return {
    title: `${s.name} — ${GRADE_SHORT[s.grade]}`,
    description: s.summary,
    alternates: { canonical: `/subjects/${id}` },
  };
}

export default async function SubjectPage({ params }: Props) {
  const { id } = await params;
  const s = getSubject(id);
  if (!s) notFound();
  const grade = getGrade(s.grade)!;
  const teachers = teachersFor(s.key);
  const user = await getCurrentUser();
  const n = lessonCount(s);
  const sources = FREE_SOURCES.filter((f) => f.subjects === "all" || f.subjects.includes(s.key));
  const pubs = publisherLinks(s.name, s.grade).filter((p) => p.publisher.subjects === "all" || p.publisher.subjects.includes(s.key));

  return (
    <>
      <section className={`bg-gradient-to-br ${s.color} text-white`}>
        <div className="mx-auto max-w-7xl px-4 py-10">
          <nav className="text-sm text-white/80">
            <Link href="/" className="hover:underline">الرئيسية</Link> /{" "}
            <Link href={`/grades/${grade.id}`} className="hover:underline">{GRADE_SHORT[grade.id]}</Link> / {s.name}
          </nav>
          <div className="mt-3 flex items-center gap-4">
            <span className="text-6xl">{s.icon}</span>
            <div>
              <h1 className="text-4xl font-black">{s.name}</h1>
              <p className="text-white/90">{grade.name}</p>
              <p className="mt-1 text-sm text-white/80">{s.scope}</p>
            </div>
          </div>
          <p className="mt-4 max-w-3xl leading-8 text-white/95">{s.summary}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href={`/assistant?subject=${s.id}&mode=summary`} className="rounded-lg bg-white px-4 py-2 text-sm font-extrabold text-indigo-900 hover:bg-amber-100">
              ✨ لخّص مع المساعد
            </Link>
            <Link href={`/assistant?subject=${s.id}&mode=exam`} className="rounded-lg bg-black/25 px-4 py-2 text-sm font-extrabold ring-1 ring-white/40 hover:bg-black/35">
              📝 أنشئ امتحانًا
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[1fr_340px]">
        <div className="space-y-8">
          <section>
            <h2 className="mb-3 text-2xl font-black text-indigo-950">📚 كتب الوزارة (PDF)</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {s.books.map((b) => (
                <a
                  key={b.url}
                  href={b.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="card-lift flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-900"
                >
                  <span>{b.title}</span>
                  <span>⬇</span>
                </a>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-500">
              الروابط من موقع الوزارة (كتب 2026/2027). إن لم يفتح الرابط فجرّب{" "}
              <a href={grade.libraryUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-indigo-700 underline">
                المكتبة الإلكترونية للوزارة
              </a>
              ؛ وقد يحتاج الدخول من داخل مصر.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-black text-indigo-950">🗂️ الدروس والمحاضرات</h2>
            {!s.tocVerified && (
              <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm leading-7 text-amber-900">
                ⚠️ عناوين هذه المادة مُنظَّمة بحسب محاور المنهج، وقد تختلف تسميات بعض الدروس عن الفهرس الرسمي. راجع فهرس كتاب الوزارة للتأكد،
                ويمكنك دائمًا كتابة عنوان أي درس يدويًا في المساعد الذكي.
              </div>
            )}
            {n === 0 ? (
              <div className="rounded-2xl border border-dashed border-indigo-200 bg-white p-8 text-center">
                <p className="font-bold text-indigo-950">فهرس دروس هذه المادة غير مُدرج بعد.</p>
                <p className="mt-1 text-sm text-slate-600">افتح كتاب الوزارة أعلاه، ثم اكتب عنوان الدرس في المساعد الذكي ليلخّصه أو يمتحنك فيه.</p>
                <Link href={`/assistant?subject=${s.id}&mode=summary`} className="mt-4 inline-block rounded-lg bg-indigo-700 px-5 py-2 font-bold text-white hover:bg-indigo-800">
                  افتح المساعد الذكي
                </Link>
              </div>
            ) : (
              <LessonList subjectId={s.id} grade={s.grade} units={s.units} teachers={teachers} loggedIn={Boolean(user)} />
            )}
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-black text-indigo-950">📘 كتب خارجية للمادة</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {pubs.map(({ publisher, url }) => (
                <a
                  key={publisher.id}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="card-lift rounded-xl border border-indigo-100 bg-white p-4"
                >
                  <h3 className="font-extrabold text-indigo-900">كتاب {publisher.name} — {s.name}</h3>
                  <p className="mt-1 text-xs leading-6 text-slate-600">{publisher.desc}</p>
                  <span className="mt-2 inline-block text-xs font-bold text-amber-700">ابحث عنه ↗</span>
                </a>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-500">الكتب الخارجية مدفوعة ومحمية بحقوق النشر؛ نعرض روابط بحث لشرائها من مكتبة أو موزع معتمد.</p>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-indigo-100 bg-white p-5">
            <h2 className="mb-3 text-lg font-black text-indigo-950">🧑‍🏫 مدرسو المادة</h2>
            {teachers.length === 0 && (
              <p className="text-sm leading-7 text-slate-600">
                مادة جديدة في نظام البكالوريا ولم نُدرج لها مدرسين بعد.{" "}
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`شرح ${s.name} تانية ثانوي بكالوريا`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-indigo-700 underline"
                >
                  ابحث عن شروحات المادة على يوتيوب ↗
                </a>
              </p>
            )}
            <ul className="space-y-3">
              {teachers.map((t) => (
                <li key={t.id}>
                  <Link href={`/teachers/${t.id}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-indigo-50">
                    <Avatar teacher={t} size={48} />
                    <div className="min-w-0">
                      <p className="truncate font-bold text-slate-900">{t.name}</p>
                      <p className="truncate text-xs text-slate-500">{t.channel}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-indigo-100 bg-white p-5">
            <h2 className="mb-3 text-lg font-black text-indigo-950">🆓 مصادر مجانية إضافية</h2>
            <ul className="space-y-3 text-sm">
              {sources.map((f) => (
                <li key={f.url}>
                  <a href={f.url} target="_blank" rel="noopener noreferrer" className="font-bold text-indigo-700 hover:underline">
                    {f.name} ↗
                  </a>
                  <p className="text-xs text-slate-500">{f.desc}</p>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </>
  );
}
