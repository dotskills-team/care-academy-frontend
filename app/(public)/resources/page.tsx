import Link from "next/link";
import { ArrowRight, CalendarDays, Download, FileSpreadsheet, FileText, Info } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/Reveal";
import Faq from "@/components/Faq";
import Icon from "@/components/Icon";
import { GuideCard, LeadPostCard, SidePostCard } from "@/components/resources/ArticleCards";
import { getArticles, getDownloads, getFaqs, getIntakeEvents, type IntakeStatus } from "@/lib/api/resources";
import { formatDay, formatFileSize } from "@/lib/formatDay";

export const metadata = { title: "Resources" };

// The large card and three beside it. The rest are on /resources/blog.
const POSTS_SHOWN = 4;
// The API's largest page
const MAX_GUIDES = 50;

const statusStyles: Record<IntakeStatus, string> = {
  Open: "bg-emerald-50 text-emerald-700",
  "Closing soon": "bg-accent-100 text-accent-700",
  Upcoming: "bg-brand-50 text-brand-700",
  Closed: "bg-slate-100 text-slate-600",
};

// The sticky navbar and jump bar cover the top of the page, so anchors stop below them.
const anchorClass = "section scroll-mt-28";

export default async function ResourcesPage() {
  const [{ articles: guides }, { articles: posts, total: postCount }, downloads, intakes, faqs] = await Promise.all([
    getArticles("guide", { limit: MAX_GUIDES }),
    getArticles("blog", { limit: POSTS_SHOWN }),
    getDownloads(),
    getIntakeEvents(),
    getFaqs(),
  ]);
  const [leadPost, ...otherPosts] = posts;

  // Sections without content are left out, along with their jump link
  const jumpLinks = [
    { id: "guides", label: "Guides", icon: "BookOpen", show: guides.length > 0 },
    { id: "blog", label: "Blog", icon: "Newspaper", show: posts.length > 0 },
    { id: "downloads", label: "Downloads", icon: "Download", show: downloads.length > 0 },
    { id: "intakes", label: "Intake Calendar", icon: "CalendarDays", show: intakes.length > 0 },
    { id: "faq", label: "FAQ", icon: "CircleHelp", show: faqs.length > 0 },
  ].filter((link) => link.show);

  return (
    <>
      <section className="bg-gradient-to-br from-brand-700 to-brand-800 text-white">
        <div className="container py-16 text-center">
          <h1 className="text-4xl font-bold">Resources</h1>
          <p className="mt-3 text-accent-300">Guides, blogs, downloads and the intake calendar.</p>
        </div>
      </section>

      {/* Jump bar, under the h-16 navbar */}
      {jumpLinks.length > 1 && (
        <nav aria-label="Resource sections" className="sticky top-16 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="container overflow-x-auto">
            <ul className="mx-auto flex w-max gap-2 py-3">
              {jumpLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
                  >
                    <Icon name={link.icon} className="h-4 w-4" />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      )}

      {jumpLinks.length === 0 && (
        <p className="section text-center text-slate-500">Guides and downloads are coming soon.</p>
      )}

      {/* Guides */}
      {guides.length > 0 && (
        <section id="guides" className={anchorClass}>
          <div className="container">
            <Reveal dir="up">
              <SectionHeading center eyebrow="Learn" title="Study Abroad Guides" subtitle="Practical, step-by-step help for each stage of your journey." />
            </Reveal>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {guides.map((guide, i) => (
                <Reveal key={guide._id} dir="up" delay={(i % 3) * 120} className="h-full">
                  <GuideCard guide={guide} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Blog */}
      {leadPost && (
        <section id="blog" className={`${anchorClass} bg-slate-50`}>
          <div className="container">
            <Reveal dir="up">
              <SectionHeading eyebrow="Blog" title="Latest Articles" subtitle="Advice and updates for students planning to study abroad." />
            </Reveal>
            {/* A single post does not stretch across the page */}
            <div className={`grid gap-6 ${otherPosts.length > 0 ? "lg:grid-cols-2" : "max-w-2xl"}`}>
              <Reveal dir="left" className="h-full">
                <LeadPostCard post={leadPost} />
              </Reveal>
              {otherPosts.length > 0 && (
                <div className="flex flex-col gap-6">
                  {otherPosts.map((post, i) => (
                    <Reveal key={post._id} dir="right" delay={i * 120}>
                      <SidePostCard post={post} />
                    </Reveal>
                  ))}
                </div>
              )}
            </div>
            {postCount > POSTS_SHOWN && (
              <div className="mt-10 text-center">
                <Link href="/resources/blog" className="btn-outline px-6 py-3">
                  View All Articles <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Downloads */}
      {downloads.length > 0 && (
        <section id="downloads" className={anchorClass}>
          <div className="container">
            <Reveal dir="up">
              <SectionHeading center eyebrow="Free Downloads" title="Checklists & Templates" subtitle="Handy files to help you prepare your application." />
            </Reveal>
            <ul className="grid gap-5 md:grid-cols-2">
              {downloads.map((file) => {
                const FileIcon = file.fileType.startsWith("XLS") ? FileSpreadsheet : FileText;
                return (
                  <li key={file._id} className="card group flex items-center gap-4 p-5">
                    <span className="icon-badge shrink-0"><FileIcon className="h-6 w-6" /></span>
                    <div className="min-w-0 flex-1">
                      <h3 className="break-words font-semibold text-slate-900">{file.title}</h3>
                      {file.description && <p className="mt-0.5 text-sm text-slate-600">{file.description}</p>}
                      <p className="mt-1 text-xs font-medium text-slate-500">{file.fileType} · {formatFileSize(file.fileSize)}</p>
                    </div>
                    {/* PDFs open in a new tab; the API sends other types as attachments */}
                    <a
                      href={file.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Download ${file.title}`}
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent-500 text-slate-900 transition hover:bg-accent-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2"
                    >
                      <Download className="h-5 w-5" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {/* Intake calendar */}
      {intakes.length > 0 && (
        <section id="intakes" className={`${anchorClass} bg-brand-800 text-white`}>
          <div className="container">
            <Reveal dir="up">
              <div className="mx-auto mb-12 max-w-2xl text-center">
                <p className="text-sm font-semibold uppercase tracking-wider text-accent-400">Plan Ahead</p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight md:text-[2.5rem] md:leading-tight">Intake Calendar</h2>
                <p className="mt-4 text-brand-100">See which intakes are coming up and when to apply.</p>
              </div>
            </Reveal>

            <div className="overflow-x-auto rounded-2xl bg-white text-slate-800 shadow-2xl">
              <table className="w-full min-w-[40rem] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th scope="col" className="px-6 py-4">Intake</th>
                    <th scope="col" className="px-6 py-4">Countries</th>
                    <th scope="col" className="px-6 py-4">Apply by</th>
                    <th scope="col" className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {intakes.map((event) => (
                    <tr key={event._id} className="transition hover:bg-brand-50">
                      <th scope="row" className="px-6 py-4 font-semibold text-slate-900">
                        <span className="flex items-center gap-3">
                          <CalendarDays className="h-5 w-5 shrink-0 text-accent-600" />
                          {event.title}
                        </span>
                      </th>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {event.countries.map((country) => (
                            <Link
                              key={country._id}
                              href={`/destinations/${country.slug}`}
                              className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700 transition hover:bg-brand-100 hover:text-brand-700"
                            >
                              {country.name}
                            </Link>
                          ))}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-slate-600">{formatDay(event.deadline)}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[event.status]}`}>
                          {event.status}
                        </span>
                        {event.status === "Upcoming" && event.opensAt && (
                          <span className="mt-1 block whitespace-nowrap text-xs text-slate-500">Opens {formatDay(event.opensAt)}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-5 flex items-start justify-center gap-2 text-sm text-brand-100">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              Deadlines differ by university and programme. Please confirm with a counsellor before you plan.
            </p>
          </div>
        </section>
      )}

      {/* FAQ, then the closing call to action */}
      <section id="faq" className={`${anchorClass} bg-slate-50`}>
        <div className="container">
          {faqs.length > 0 && (
            <div className="mb-14">
              <Reveal dir="up">
                <SectionHeading center eyebrow="FAQ" title="Frequently Asked Questions" />
              </Reveal>
              <Faq items={faqs} />
            </div>
          )}

          <div className="rounded-2xl bg-brand-700 p-10 text-center text-white">
            <h2 className="text-2xl font-bold">Still have questions?</h2>
            <p className="mt-2 text-accent-300">Book a free consultation and let our counsellors guide you.</p>
            <Link href="/contact" className="btn-accent mt-6">Book Free Consultation</Link>
          </div>
        </div>
      </section>
    </>
  );
}
