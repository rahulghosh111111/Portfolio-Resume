import Image from "next/image";
import { testimonials } from "@/lib/data";

export function Teammates() {
  return (
    <section id="teammates" aria-labelledby="teammates-title" className="border-t border-line/60 py-20 sm:py-28">
      <div className="wrap">
        <h2 id="teammates-title" className="section-title">
          What teammates say
        </h2>
        <div className="mt-12 grid gap-x-16 gap-y-12 md:grid-cols-2">
          {testimonials.map((t) => (
            <figure key={t.name}>
              <blockquote className="font-display text-2xl leading-snug tracking-tight">“{t.comment}”</blockquote>
              <figcaption className="mt-5 flex items-center gap-3 text-soft">
                <Image src={t.image} alt="" width={44} height={44} className="size-11 rounded-full object-cover" />
                {t.name}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
