import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Quote, MapPin, GraduationCap, Building2, Wallet, ExternalLink } from "lucide-react";
import HeroSlider from "@/components/HeroSlider";
import HeroSearch from "@/components/HeroSearch";
import SectionHeading from "@/components/SectionHeading";
import Faq from "@/components/Faq";
import Icon from "@/components/Icon";
import Reveal from "@/components/Reveal";
import ApplySteps from "@/components/ApplySteps";
import Flag from "@/components/Flag";
import InquiryFormSection from "@/components/InquiryFormSection";
import { formImage, intro, servicesImage, introImage } from "@/lib/home";
import UniversityCard from "@/components/universities/UniversityCard";
import { getScholarships } from "@/lib/api/scholarships";
import { getPartners } from "@/lib/api/partners";
import { formatDay } from "@/lib/formatDay";
import { getTestimonials } from "@/lib/api/testimonials";
import { getCountries } from "@/lib/api/countries";
import { getUniversities } from "@/lib/api/universities";
import { getServices } from "@/lib/api/services";
import { getFaqs } from "@/lib/api/resources";

export default async function HomePage() {
  const [countries, { universities: featuredUniversities }, services, faqs, testimonials, scholarships, partners] = await Promise.all([
    getCountries(),
    getUniversities({ featured: true, limit: 3 }),
    getServices(),
    getFaqs(),
    getTestimonials(),
    getScholarships(),
    getPartners(),
  ]);
  const featured = countries.filter((c) => c.isFeatured);
  const featuredServices = services.filter((s) => s.isFeatured);
  const introStats = [
    ...(countries.length
      ? [{ value: countries.length, suffix: "", label: "European Countries", icon: "Globe2" }]
      : []),
    ...(services.length
      ? [{ value: services.length, suffix: "", label: "Core Services", icon: "ClipboardCheck" }]
      : []),
  ];

  return (
    <>
      {/* Hero + search */}
      <HeroSlider destinationCount={countries.length}>
        <HeroSearch />
      </HeroSlider>


      {/* Intro + stats */}
      <section className="section">
        <div className="container grid items-center gap-12 lg:grid-cols-2">
          <Reveal dir="left">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-xl">
            <Image src={introImage} alt="Student counselling session" fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
          </div>
          </Reveal>
          <Reveal dir="right">
          <div>
            <p className="eyebrow">About CARE</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 md:text-[2.5rem] md:leading-tight">{intro.title}</h2>
            <p className="mt-4 leading-relaxed text-slate-600">{intro.text}</p>
            <div className="mt-6 flex flex-wrap gap-4">
              {introStats.map((st) => (
                <div key={st.label} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon name={st.icon} className="h-6 w-6" /></span>
                  <div>
                    <p className="text-2xl font-bold text-slate-900">{st.value}{st.suffix}</p>
                    <p className="text-sm text-slate-500">{st.label}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link href="/about" className="btn-primary mt-8">About CARE <ArrowRight className="h-4 w-4" /></Link>
          </div>
          </Reveal>
        </div>
      </section>

      {/* Featured destinations */}
      {featured.length > 0 && <section className="section">
        <div className="container">
          <Reveal dir="up"><SectionHeading center eyebrow="Study Destinations" title="Featured Destinations" subtitle="Choose from leading study destinations and let our advisors match you with the right university." /></Reveal>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((d, i) => (
              <Reveal key={d.slug} dir={i % 3 === 0 ? "left" : i % 3 === 2 ? "right" : "up"} delay={(i % 3) * 120} className="h-full">
              <Link href={`/destinations/${d.slug}`} className="card group block h-full overflow-hidden">
                <div className="relative h-52 w-full overflow-hidden bg-brand-700">
                  {d.image && <Image src={d.image} alt={`Study in ${d.name}`} fill sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />}
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-900/80 to-transparent" />
                  <span className="absolute right-4 top-3"><Flag code={d.code} name={d.name} className="h-6 w-9" /></span>
                  <h3 className="absolute bottom-4 left-5 flex items-center gap-2 text-xl font-semibold text-white">
                    <MapPin className="h-5 w-5 text-accent-400" /> {d.name}
                  </h3>
                </div>
                <div className="p-5">
                  <p className="line-clamp-2 text-sm leading-relaxed text-slate-600">{d.intro}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-sm font-semibold text-brand-700">Study in {d.name}</span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-500 px-4 py-1.5 text-sm font-semibold text-slate-900 transition group-hover:bg-accent-400">
                      Discover <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>}


      {/* Services */}
      {featuredServices.length > 0 && <section className="section bg-slate-50">
        <div className="container grid items-center gap-12 lg:grid-cols-2">
          <Reveal dir="left">
          <div>
            <SectionHeading eyebrow="CARE" title="Our Services" />
            <div className="grid gap-5 sm:grid-cols-2">
              {featuredServices.map((sv, i) => (
                <Reveal key={sv._id} dir="up" delay={(i % 2) * 100 + 150}>
                <div className="card card-accent h-full p-5 pt-6">
                  <span className="icon-badge"><Icon name={sv.homeIcon || "ClipboardCheck"} className="h-6 w-6" /></span>
                  <h3 className="mt-4 font-semibold text-slate-900">{sv.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{sv.description}</p>
                </div>
                </Reveal>
              ))}
            </div>
            <Link href="/services" className="btn-outline mt-8">View Services <ArrowRight className="h-4 w-4" /></Link>
          </div>
          </Reveal>
          <Reveal dir="right" className="hidden lg:block">
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl shadow-xl">
            <Image src={servicesImage} alt="Advisors discussing a student application" fill sizes="50vw" className="object-cover" />
          </div>
          </Reveal>
        </div>
      </section>}

      <ApplySteps />

      {/* Featured universities */}
      {featuredUniversities.length > 0 && <section className="section bg-slate-50">
        <div className="container">
          <SectionHeading center eyebrow="Universities" title="Featured Universities" subtitle="A glimpse of our partner and listed universities." />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredUniversities.map((u) => (
              <UniversityCard key={u._id} university={u} />
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link href="/universities" className="btn-outline px-6 py-3">
              View All Universities <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>}

      {/* Scholarships */}
      {scholarships.length > 0 && <section id="scholarships" className="section scroll-mt-20 bg-brand-800 text-white">
        <div className="container">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-accent-400">Funding</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight md:text-[2.5rem] md:leading-tight">Scholarships Available</h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {scholarships.map((s) => (
              <div key={s._id} className="flex flex-col break-words rounded-2xl border border-white/10 bg-white/10 p-6 backdrop-blur transition hover:-translate-y-1 hover:border-accent-400/60 hover:bg-white/15">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent-500 text-slate-900">
                  <Wallet className="h-5 w-5" />
                </span>
                <p className="mt-4 text-sm text-brand-100">{s.country.name}</p>
                <h3 className="mt-1 font-semibold">{s.name}</h3>
                {s.provider && <p className="mt-1 text-xs text-brand-100">{s.provider}</p>}
                <p className="mt-4 text-xl font-bold text-accent-400">{s.amount}</p>
                <p className="mt-1 flex items-start gap-1.5 text-xs text-brand-100">
                  <GraduationCap className="h-3.5 w-3.5 shrink-0" /> {s.levels.join(", ")}
                </p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4 text-xs">
                  {s.deadline && <span className="text-brand-100">Apply by {formatDay(s.deadline)}</span>}
                  {s.link && (
                    <a href={s.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-accent-400 hover:underline">
                      Official details <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>}

      {/* Success stories */}
      {testimonials.length > 0 && <section id="success-stories" className="section scroll-mt-20">
        <div className="container">
          <SectionHeading center eyebrow="Success Stories" title="What Our Students Say" />
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <figure key={t._id} className="card card-accent flex flex-col p-6 pt-7">
                <Quote className="h-9 w-9 text-accent-500" />
                <blockquote className="mt-3 flex-1 break-words leading-relaxed text-slate-600">{t.quote}</blockquote>
                <figcaption className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4">
                  <span className="relative grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-brand-600 font-bold text-white ring-2 ring-accent-500">
                    {t.image
                      ? <Image src={t.image} alt={t.name} fill sizes="44px" className="object-cover" />
                      : <span aria-hidden="true">{t.name.charAt(0).toUpperCase()}</span>}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-slate-900">{t.name}</span>
                    <span className="block text-xs text-slate-500">{t.course}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>}

      {/* Partners */}
      {partners.length > 0 && <section id="partners" className="section scroll-mt-20">
        <div className="container">
          <SectionHeading center eyebrow="Partners" title="Our Partners" />
          <ul className="flex flex-wrap justify-center gap-5">
            {partners.map((p) => {
              const logo = p.image
                ? <span className="relative block h-16 w-full"><Image src={p.image} alt={p.name} fill sizes="200px" className="object-contain" /></span>
                : <span className="break-words text-center font-semibold text-slate-700">{p.name}</span>;
              const box = "card grid h-28 w-full place-items-center p-5";
              return (
                <li key={p._id} className="w-40 sm:w-52">
                  {p.website
                    ? <a href={p.website} target="_blank" rel="noopener noreferrer" title={p.name} className={box}>{logo}</a>
                    : <div title={p.name} className={box}>{logo}</div>}
                </li>
              );
            })}
          </ul>
        </div>
      </section>}

      {/* FAQ */}
      {faqs.length > 0 && <section className="section bg-slate-50">
        <div className="container">
          <Reveal dir="up"><SectionHeading center eyebrow="FAQ" title="Frequently Asked Questions" /></Reveal>
          <Faq items={faqs} />
        </div>
      </section>}

      {/* Inquiry form */}
      <section id="consultation-booking-form" className="section scroll-mt-20 bg-brand-800 text-white">
        <div className="container grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal dir="left">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-accent-400">Get in touch</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight md:text-[2.5rem] md:leading-tight">Book a free consultation with our experts</h2>
            <p className="mt-4 text-brand-100">Tell us about your goals and a counsellor will contact you with the right next steps.</p>
            <div className="relative mt-8 hidden aspect-[4/3] overflow-hidden rounded-3xl shadow-2xl lg:block">
              <Image src={formImage} alt="A student holding a book" fill sizes="50vw" className="object-cover" />
            </div>
          </div>
          </Reveal>
          <Reveal dir="right">
          <div className="text-slate-800">
            <InquiryFormSection />
          </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
