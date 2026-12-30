import Link from "next/link";
import type { Metadata } from "next";
import { subjectLabel, type SubjectKey } from "@/data/curriculum";
import { TEACHERS, teacherChannelLink } from "@/data/teachers";
import { Avatar } from "@/components/Avatar";

export const metadata: Metadata = {
  title: "المدرسون",
  description: "وجوه المدرسين الذين يقدّمون شروحات مجانية للبكالوريا المصرية والثانوية العامة، مصنفين حسب المادة.",
  alternates: { canonical: "/teachers" },
};

const ORDER: SubjectKey[] = ["arabic", "english", "physics", "chemistry", "biology", "math", "history", "geography", "psychology", "programming", "lang2"];

export default function TeachersPage() {
  const official = TEACHERS.filter((t) => t.official);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-4xl font-black text-indigo-950">🧑‍🏫 المدرسون</h1>
      <p className="mt-2 max-w-3xl leading-8 text-slate-600">
        مدرسون يقدّمون شروحاتهم مجانًا على يوتيوب. الوجوه المعروضة <b>رسومات رمزية</b> (لا صور شخصية احترامًا لحقوق الصور)، ويؤدي الضغط على أي مدرس
        إلى صفحته وقائمة محاضراته حسب المادة والدرس.
      </p>

      <section className="mt-8">
        <h2 className="mb-3 text-xl font-black text-indigo-900">🏫 القناة الرسمية</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {official.map((t) => (
            <TeacherCard key={t.id} id={t.id} />
          ))}
        </div>
      </section>

      {ORDER.map((key) => {
        const list = TEACHERS.filter((t) => !t.official && t.subjects.includes(key));
        if (!list.length) return null;
        const lab = subjectLabel(key);
        return (
          <section key={key} className="mt-10">
            <h2 className="mb-3 text-xl font-black text-indigo-900">
              {lab.icon} {key === "math" ? "الرياضيات (بحتة وتطبيقية)" : lab.name} <span className="text-sm font-semibold text-slate-500">({list.length})</span>
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((t) => (
                <TeacherCard key={t.id} id={t.id} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function TeacherCard({ id }: { id: string }) {
  const t = TEACHERS.find((x) => x.id === id)!;
  return (
    <div className="card-lift flex gap-4 rounded-2xl border border-indigo-100 bg-white p-4">
      <Avatar teacher={t} size={72} />
      <div className="min-w-0 flex-1">
        <Link href={`/teachers/${t.id}`} className="block truncate text-lg font-extrabold text-indigo-950 hover:text-indigo-700">
          {t.name}
        </Link>
        <p className="truncate text-xs font-semibold text-amber-700">{t.channel}</p>
        <p className="mt-1 line-clamp-2 text-xs leading-6 text-slate-600">{t.bio}</p>
        <div className="mt-2 flex gap-2 text-xs font-bold">
          <Link href={`/teachers/${t.id}`} className="rounded-lg bg-indigo-700 px-3 py-1 text-white hover:bg-indigo-800">المحاضرات</Link>
          <a href={teacherChannelLink(t)} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-rose-50 px-3 py-1 text-rose-700 hover:bg-rose-100">القناة ↗</a>
        </div>
      </div>
    </div>
  );
}
