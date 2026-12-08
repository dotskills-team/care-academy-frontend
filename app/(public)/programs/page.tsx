import { GraduationCap } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import { getPrograms } from "@/lib/api/programs";

export const metadata = { title: "Study Programs" };

const emptyClass = "text-sm text-slate-500";

export default async function ProgramsPage() {
  const programs = await getPrograms();
  const levels = programs.filter((p) => p.kind === "level");
  const categories = programs.filter((p) => p.kind === "subject");

  return (
    <>
      <section className="bg-gradient-to-br from-brand-700 to-brand-800 text-white">
        <div className="container py-16 text-center">
          <h1 className="text-4xl font-bold">Study Programs</h1>
          <p className="mt-3 text-accent-300">Browse by study level or by subject category.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading eyebrow="By Level" title="Study Levels" />
          {levels.length === 0 ? (
            <p className={emptyClass}>Study levels will be listed here soon.</p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {levels.map((p) => (
                <div key={p._id} className="card card-accent border-brand-200 bg-gradient-to-b from-brand-50 to-white p-6 shadow-[0_14px_32px_-16px_rgba(15,23,42,0.25)]">
                  <span className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-brand-600 text-white">
                    <GraduationCap aria-hidden="true" className="h-6 w-6" />
                  </span>
                  <h3 className="break-words text-lg font-bold text-brand-700">{p.name}</h3>
                  {p.description && <p className="mt-2 text-sm text-slate-600">{p.description}</p>}
                  {p.subjects.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-brand-100 pt-4">
                      {p.subjects.map((s) => (
                        <span key={s} className="rounded-full border border-brand-200 bg-white px-3 py-1 text-xs font-medium text-brand-700">{s}</span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section bg-slate-50">
        <div className="container">
          <SectionHeading eyebrow="By Subject" title="Subject Categories" />
          {categories.length === 0 ? (
            <p className={emptyClass}>Subject categories will be listed here soon.</p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((c) => (
                <div key={c._id} className="card flex items-center gap-4 p-5">
                  <span className="text-3xl" aria-hidden="true">{c.icon || "📚"}</span>
                  <div className="min-w-0">
                    <h3 className="break-words font-semibold text-slate-900">{c.name}</h3>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
