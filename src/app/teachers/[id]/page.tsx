import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { GRADE_SHORT, SUBJECTS } from "@/data/curriculum";
import { getTeacher, lectureLink, teacherChannelLink } from "@/data/teachers";
import { Avatar } from "@/components/Avatar";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const t = getTeacher(id);
  return {
    title: t ? `${t.name} — محاضرات مجانية` : "المدرس",
    description: t?.bio,
    alternates: { canonical: `/teachers/${id}` },
  };
}

export default async function TeacherPage({ params }: Props) {
  const { id } = await params;
  const t = getTeacher(id);
  if (!t) notFound();
  const subjects = SUBJECTS.filter((s) => t.subjects.includes(s.key));
  const lectures = subjects.reduce((n, s) => n + s.units.reduce((m, u) => m + u.lessons.length, 0), 0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <nav className="text-sm text-slate-500">
        <Link href="/teachers" className="hover:underline">المدرسون</Link> / {t.name}
      </nav>
      <div className="mt-4 flex flex-col items-center gap-5 rounded-3xl border border-indigo-100 bg-white p-6 text-center sm:flex-row sm:text-right">
        <Avatar teacher={t} size={120} />
        <div className="flex-1">
          <h1 className="text-3xl font-black text-indigo-950">{t.name}</h1>
          <p className="font-bold text-amber-700">{t.channel}</p>
          <p className="mt-2 leading-8 text-slate-600">{t.bio}</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2 text-sm font-bold sm:justify-start">
            <a href={teacherChannelLink(t)} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-rose-600 px-4 py-2 text-white hover:bg-rose-700">
              ▶ القناة على يوتيوب
            </a>
            <span className="rounded-lg bg-indigo-50 px-4 py-2 text-indigo-800">{lectures} رابط محاضرة</span>
          </div>
        </div>
      </div>
      {!t.channelUrl && (
        <p className="mt-3 text-xs text-slate-500">
          رابط القناة يفتح نتائج البحث عن قناة المدرس على يوتيوب لضمان وصولك إلى القناة الصحيحة.
        </p>
      )}

      <div className="mt-8 space-y-5">
        {subjects.map((s) => (
          <details key={s.id} className="overflow-hidden rounded-2xl border border-indigo-100 bg-white">
            <summary className={`flex cursor-pointer items-center gap-3 bg-gradient-to-l ${s.color} px-5 py-4 text-white`}>
              <span className="text-2xl">{s.icon}</span>
              <span className="flex-1 font-extrabold">
                {s.name} — {GRADE_SHORT[s.grade]}
              </span>
              <span className="text-sm">{s.units.reduce((n, u) => n + u.lessons.length, 0)} درس ▾</span>
            </summary>
            <div className="p-4">
              {s.units.length === 0 && <p className="text-sm text-slate-500">لا يوجد فهرس دروس لهذه المادة بعد.</p>}
              {s.units.map((u) => (
                <div key={u.id} className="mb-4">
                  <h3 className="mb-2 text-sm font-extrabold text-indigo-900">{u.title}</h3>
                  <ul className="grid gap-1 sm:grid-cols-2">
                    {u.lessons.map((l) => (
                      <li key={l.id}>
                        <a
                          href={lectureLink(t, l.title, s.grade)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-rose-50 hover:text-rose-700"
                        >
                          ▶ {l.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <Link href={`/subjects/${s.id}`} className="text-sm font-bold text-indigo-700 underline">
                صفحة المادة كاملة
              </Link>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
