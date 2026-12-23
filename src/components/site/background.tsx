import { FaExternalLinkAlt } from "react-icons/fa";
import { certificationItems, educationItems, experienceItems } from "@/lib/data";
import type { TimelineItem } from "@/lib/types";
import { RunGame } from "./games/run";

const years = (range: string) => range.replace(" - ", " to ");

function Entries({ title, items }: { title: string; items: TimelineItem[] }) {
  return (
    <div>
      <h3 className="text-2xl font-bold tracking-tight">{title}</h3>
      <ul className="mt-5 grid gap-7">
        {items.map((i) => (
          <li key={i.id}>
            <p className="text-lg font-semibold">{i.title}</p>
            <p className="text-soft">
              {i.place}, {years(i.year)}
            </p>
            {i.link && (
              <a href={i.link} target="_blank" rel="noopener noreferrer" className="text-link mt-2">
                {i.link.replace(/^https:\/\/(www\.)?/, "")}
              </a>
            )}
            {i.description && <p className="mt-2 max-w-[56ch] leading-relaxed text-soft">{i.description}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Background() {
  return (
    <section id="background" className="py-20 sm:py-28">
      <div className="wrap">
        <h2 className="section-title">Background</h2>
        <div className="mt-12 grid gap-14 md:grid-cols-2 md:gap-16">
          <Entries title="Experience" items={experienceItems} />
          <Entries title="Education" items={educationItems} />
        </div>

        <h3 className="mt-16 text-2xl font-bold tracking-tight">Certificates</h3>
        <ul className="mt-4 grid md:grid-cols-2 md:gap-x-16">
          {certificationItems.map((c) => (
            <li key={c.id} className="flex items-start justify-between gap-6 border-t border-line py-4">
              <div>
                <p className="font-semibold">{c.title}</p>
                <p className="text-sm text-soft">
                  {c.place}, {years(c.year)}
                </p>
              </div>
              {c.link && (
                <a
                  href={c.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View ${c.title}`}
                  className="-m-2 p-3 text-soft transition-colors hover:text-hot"
                >
                  <FaExternalLinkAlt aria-hidden />
                </a>
              )}
            </li>
          ))}
        </ul>

        <RunGame />
      </div>
    </section>
  );
}
