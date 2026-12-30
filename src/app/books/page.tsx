import Link from "next/link";
import type { Metadata } from "next";
import { GRADES, subjectsOfGrade } from "@/data/curriculum";
import { PUBLISHERS, publisherLinks } from "@/data/teachers";

export const metadata: Metadata = {
  title: "الكتب",
  description: "روابط كتب وزارة التربية والتعليم PDF لكل مادة، والكتب الخارجية مثل الامتحان والأضواء والمعاصر والبرهان.",
  alternates: { canonical: "/books" },
};

export default function BooksPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-4xl font-black text-indigo-950">📚 الكتب</h1>
      <p className="mt-2 max-w-3xl leading-8 text-slate-600">
        كتب الوزارة المجانية (طبعة 2026/2027) من خوادم الوزارة، وبجانبها الكتب الخارجية الأشهر لكل مادة.
      </p>

      <section className="mt-6 grid gap-3 md:grid-cols-3">
        {PUBLISHERS.map((p) => (
          <div key={p.id} className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <h2 className="font-extrabold text-amber-900">كتاب {p.name}</h2>
            <p className="mt-1 text-xs leading-6 text-amber-800">{p.desc}</p>
          </div>
        ))}
      </section>

      {GRADES.map((g) => (
        <section key={g.id} className="mt-12">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-black text-indigo-950">
              {g.icon} {g.name}
            </h2>
            <a href={g.libraryUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 hover:bg-emerald-200">
              المكتبة الإلكترونية للوزارة ↗
            </a>
          </div>
          <div className="mt-4 space-y-4">
            {subjectsOfGrade(g.id).map((s) => (
              <div key={s.id} className="rounded-2xl border border-indigo-100 bg-white p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-extrabold text-indigo-950">
                    {s.icon} {s.name}
                  </h3>
                  <Link href={`/subjects/${s.id}`} className="text-sm font-bold text-indigo-700 underline">الدروس</Link>
                </div>
                <div className="mt-3 grid gap-4 lg:grid-cols-2">
                  <div>
                    <p className="mb-2 text-xs font-extrabold text-emerald-700">كتب الوزارة</p>
                    <ul className="space-y-1">
                      {s.books.map((b) => (
                        <li key={b.url}>
                          <a href={b.url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-slate-800 hover:text-emerald-700">
                            ⬇ {b.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-extrabold text-amber-700">كتب خارجية</p>
                    <div className="flex flex-wrap gap-2">
                      {publisherLinks(s.name, s.grade)
                        .filter((p) => p.publisher.subjects === "all" || p.publisher.subjects.includes(s.key))
                        .map(({ publisher, url }) => (
                          <a key={publisher.id} href={url} target="_blank" rel="noopener noreferrer" className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900 hover:bg-amber-100">
                            {publisher.name} ↗
                          </a>
                        ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}

      <p className="mt-8 text-xs leading-6 text-slate-500">
        الكتب الخارجية محمية بحقوق النشر وتُباع في المكتبات؛ نوفّر روابط بحث فقط ولا نعرض نسخًا مقرصنة. إن لم تفتح روابط الوزارة فجرّب من داخل مصر أو من المكتبة الإلكترونية.
      </p>
    </div>
  );
}
