import type { Metadata } from "next";
import { SUBJECTS } from "@/data/curriculum";
import { FREE_SOURCES, TEACHERS } from "@/data/teachers";
import { LecturesBrowser } from "@/components/LecturesBrowser";

export const metadata: Metadata = {
  title: "المحاضرات المجانية",
  description: "محاضرات المدرسين المجانية مصنفة حسب المرحلة والمادة والمدرس والدرس.",
  alternates: { canonical: "/lectures" },
};

type Props = { searchParams: Promise<{ subject?: string; teacher?: string }> };

export default async function LecturesPage({ searchParams }: Props) {
  const sp = await searchParams;
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-4xl font-black text-indigo-950">🎥 المحاضرات المجانية</h1>
      <p className="mt-2 max-w-3xl leading-8 text-slate-600">
        اختر المرحلة ثم المادة ثم المدرس، وستجد لكل درس من كتاب الوزارة رابط محاضرة المدرس عنه. تفتح الروابط نتائج بحث يوتيوب عن محاضرة
        المدرس لهذا الدرس تحديدًا، فهي تعمل دائمًا حتى لو غيّر المدرس ترتيب قوائمه.
      </p>
      <div className="mt-6">
        <LecturesBrowser subjects={SUBJECTS} teachers={TEACHERS} initialSubject={sp.subject} initialTeacher={sp.teacher} />
      </div>

      <section className="mt-12 rounded-2xl border border-indigo-100 bg-white p-6">
        <h2 className="text-xl font-black text-indigo-950">🆓 منصات ومصادر مجانية إضافية</h2>
        <ul className="mt-3 grid gap-3 md:grid-cols-2">
          {FREE_SOURCES.map((f) => (
            <li key={f.url} className="rounded-xl bg-slate-50 p-4">
              <a href={f.url} target="_blank" rel="noopener noreferrer" className="font-extrabold text-indigo-700 hover:underline">
                {f.name} ↗
              </a>
              <p className="mt-1 text-sm text-slate-600">{f.desc}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
