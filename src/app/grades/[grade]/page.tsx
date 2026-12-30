import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getGrade, lessonCount, SUBJECTS, type SubjectKey } from "@/data/curriculum";
import { teachersFor } from "@/data/teachers";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ grade: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { grade } = await params;
  const g = getGrade(grade);
  return { title: g ? g.name : "المرحلة", alternates: { canonical: `/grades/${grade}` } };
}

export default async function GradePage({ params }: Props) {
  const { grade } = await params;
  const g = getGrade(grade);
  if (!g) notFound();
  const subjectOf = (key: SubjectKey) => SUBJECTS.find((s) => s.grade === g.id && s.key === key);
  const other = g.id === "bac2" ? "sec3" : "bac2";

  return (
    <>
      <section className="hero-bg text-white">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <p className="text-sm font-bold text-amber-300">{g.system}</p>
          <h1 className="mt-1 text-4xl font-black md:text-5xl">
            {g.icon} {g.name}
          </h1>
          <p className="mt-3 max-w-3xl leading-8 text-indigo-100">{g.description}</p>
          <div className="mt-6 flex flex-wrap gap-3 text-sm">
            <a href={g.libraryUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-amber-400 px-4 py-2 font-bold text-indigo-950 hover:bg-amber-300">
              المكتبة الإلكترونية للوزارة ↗
            </a>
            <Link href="/assistant" className="rounded-lg bg-white/10 px-4 py-2 font-bold ring-1 ring-white/30 hover:bg-white/20">
              المساعد الذكي ✨
            </Link>
            <Link href={`/grades/${other}`} className="rounded-lg px-4 py-2 font-bold text-indigo-200 hover:text-white">
              {other === "bac2" ? "إلى تانية بكالوريا" : "إلى تالتة ثانوي"} ←
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-10 px-4 py-10">
        {g.groups.map((grp) => (
          <section key={grp.title}>
            <div className="mb-3 flex flex-wrap items-baseline gap-3">
              <h2 className="text-2xl font-black text-indigo-950">{grp.title}</h2>
              {grp.note && <span className="text-sm text-slate-500">{grp.note}</span>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {grp.subjectKeys.map((key) => {
                const s = subjectOf(key);
                if (!s) return null;
                const n = lessonCount(s);
                return (
                  <Link key={s.id} href={`/subjects/${s.id}`} className="card-lift overflow-hidden rounded-2xl border border-indigo-100 bg-white">
                    <div className={`flex items-center gap-3 bg-gradient-to-br ${s.color} p-5 text-white`}>
                      <span className="text-4xl">{s.icon}</span>
                      <div>
                        <h3 className="text-xl font-black">{s.name}</h3>
                        <p className="text-xs text-white/85">{s.scope}</p>
                      </div>
                    </div>
                    <div className="p-4">
                      <p className="text-sm leading-7 text-slate-600">{s.summary}</p>
                      <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                        <span className="rounded-full bg-indigo-50 px-3 py-1 text-indigo-800">{n > 0 ? `${n} درس` : "كتاب رسمي"}</span>
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-800">{teachersFor(s.key).length} مدرس</span>
                        <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-800">{s.books.length} كتاب PDF</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
