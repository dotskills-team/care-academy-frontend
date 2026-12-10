import Image from "next/image";
import { Quote } from "lucide-react";
import Avatar from "@/components/Avatar";
import SectionHeading from "@/components/SectionHeading";
import { site } from "@/lib/data";
import type { LeaderMessage } from "@/lib/api/leaderMessages";

// A tinted photo panel beside the message; every second card is mirrored on large screens.
export default function LeaderMessages({ messages }: { messages: LeaderMessage[] }) {
  if (messages.length === 0) return null;

  return (
    <section id="messages" className="section scroll-mt-20">
      <div className="container">
        <SectionHeading center eyebrow="Leadership" title="Messages from Our Leaders" />
        <div className="space-y-10">
          {messages.map((m, i) => {
            const mirrored = i % 2 === 1;
            const [opening, ...paragraphs] = m.message.split(/\n\s*\n/);
            return (
              <article
                key={m._id}
                className={`card card-accent grid hover:translate-y-0 ${
                  mirrored ? "lg:grid-cols-[1fr_360px]" : "lg:grid-cols-[360px_1fr]"
                }`}
              >
                <div className={`flex items-center justify-center bg-brand-50 p-8 ${mirrored ? "lg:order-last" : ""}`}>
                  <div className="relative aspect-[4/5] w-full max-w-[280px] overflow-hidden rounded-2xl shadow-lg ring-4 ring-white">
                    {m.image
                      ? <Image src={m.image} alt={m.name || m.designation} fill sizes="280px" className="object-cover object-top" />
                      : <Avatar />}
                  </div>
                </div>

                <div className="flex min-w-0 flex-col justify-center break-words p-6 sm:p-10">
                  <Quote aria-hidden="true" className="h-10 w-10 fill-accent-200 text-accent-500" />
                  <p className="mt-5 whitespace-pre-line text-lg font-semibold text-slate-900">{opening}</p>
                  <div className="mt-4 space-y-4 leading-7 text-slate-600">
                    {paragraphs.map((paragraph, index) => (
                      <p key={index} className="whitespace-pre-line">{paragraph}</p>
                    ))}
                  </div>
                  <div className="mt-8 border-l-4 border-accent-500 pl-4">
                    <p className="text-sm italic text-slate-500">Warm regards,</p>
                    {m.name && <h3 className="mt-1 text-lg font-bold text-slate-900">{m.name}</h3>}
                    <p className="font-semibold text-brand-600">{m.designation}</p>
                    <p className="text-sm text-slate-500">CARE Consultancy</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
