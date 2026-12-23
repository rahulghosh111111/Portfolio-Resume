"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FaArrowLeft, FaArrowRight, FaGithub, FaLinkedin, FaMicrosoft, FaTimes, FaWhatsapp } from "react-icons/fa";
import { FaArrowUpRightFromSquare } from "react-icons/fa6";
import {
  certificationItems, educationItems, experienceItems, ira, profile, projects, skills, testimonials,
} from "@/lib/data";
import { games } from "@/lib/games";
import { places, type PlaceId } from "@/lib/town";
import type { TimelineItem } from "@/lib/types";
import { IraShots } from "../ira-shots";

const external = { target: "_blank", rel: "noopener noreferrer" };

function Arcade() {
  const [index, setIndex] = useState(0);
  const project = projects[index];
  const move = (by: number) => setIndex((i) => (i + by + projects.length) % projects.length);

  return (
    <div
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
      }}
    >
      <div className="relative aspect-video max-h-[40dvh] w-full overflow-hidden rounded-xl border border-line bg-deep">
        {project.image ? (
          <Image
            key={project.name}
            src={project.image}
            alt={`${project.name} screenshot`}
            fill
            sizes="(min-width: 56rem) 50rem, 92vw"
            className="object-cover object-top"
          />
        ) : (
          <ol className="grid h-full content-center gap-2 px-6 text-base sm:gap-4 sm:px-12 sm:text-2xl">
            {project.flow?.map((s, i) => (
              <li key={s} className="flex gap-4">
                <span className="font-game text-hot">{i + 1}</span> {s}
              </li>
            ))}
          </ol>
        )}
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">{project.name}</h3>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => move(-1)} aria-label="Previous project" className="btn btn-line w-11 px-0">
            <FaArrowLeft aria-hidden />
          </button>
          <span className="w-16 text-center text-sm text-soft">
            {index + 1} of {projects.length}
          </span>
          <button type="button" onClick={() => move(1)} aria-label="Next project" className="btn btn-line w-11 px-0">
            <FaArrowRight aria-hidden />
          </button>
        </div>
      </div>
      <div aria-live="polite" className="sm:min-h-40">
        <p className="mt-2 text-lg">{project.summary}</p>
        <p className="mt-2 max-w-[64ch] leading-relaxed text-soft">{project.detail}</p>
        {project.stack.length > 0 && <p className="mt-3 text-iris">{project.stack.join(", ")}</p>}
      </div>
      <div className="mt-4 flex gap-5">
        {project.live && (
          <a href={project.live} {...external} className="text-link">
            <FaArrowUpRightFromSquare aria-hidden className="text-sm" /> Open it
          </a>
        )}
        {project.repo && (
          <a href={project.repo} {...external} className="text-link">
            <FaGithub aria-hidden /> Code
          </a>
        )}
      </div>
    </div>
  );
}

function IraTower() {
  return (
    <div className="grid items-center gap-8 md:grid-cols-2">
      <div>
        <p className="font-display text-2xl leading-snug sm:text-3xl">
          Ira is a private voice assistant for Windows that I built and published.
        </p>
        <p className="mt-4 leading-relaxed text-soft">
          Speech becomes text on the PC, in English, Hindi or Bengali. Ira checks that the voice belongs to the
          owner, weighs the risk of each action, and asks before doing anything it can&apos;t undo.
        </p>
        <a href={ira.store} {...external} className="btn btn-hot mt-6">
          <FaMicrosoft aria-hidden /> Get Ira
        </a>
      </div>
      <IraShots />
    </div>
  );
}

function Entries({ items }: { items: TimelineItem[] }) {
  return (
    <ul className="divide-y divide-line">
      {items.map((item) => (
        <li key={item.id} className="py-4 first:pt-0">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6">
            <h3 className="text-lg font-bold">
              {item.link ? (
                <a href={item.link} {...external} className="text-link">
                  {item.title}
                </a>
              ) : (
                item.title
              )}
            </h3>
            <span className="text-sm text-soft">{item.year}</span>
          </div>
          <p className="text-iris">{item.place}</p>
          {item.description && <p className="mt-2 max-w-[64ch] leading-relaxed text-soft">{item.description}</p>}
        </li>
      ))}
    </ul>
  );
}

const rooms: Record<PlaceId, () => React.ReactNode> = {
  arcade: Arcade,
  ira: IraTower,
  office: () => <Entries items={experienceItems} />,
  university: () => <Entries items={[...educationItems, ...certificationItems]} />,
  tools: () => (
    <dl className="grid gap-7 sm:grid-cols-2">
      {skills.map((s) => (
        <div key={s.group}>
          <dt className="text-lg font-bold">{s.group}</dt>
          <dd className="mt-3 flex flex-wrap gap-2">
            {s.items.map((item) => (
              <span key={item} className="rounded-lg border border-line bg-raised px-3 py-1.5">
                {item}
              </span>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  ),
  cafe: () => (
    <div className="grid gap-6 sm:grid-cols-2">
      {testimonials.map((t) => (
        <figure key={t.name} className="flex gap-4">
          <Image src={t.image} alt="" width={56} height={56} className="size-14 shrink-0 rounded-full object-cover" />
          <div>
            <blockquote className="rounded-xl rounded-tl-none bg-raised px-4 py-3 leading-relaxed">“{t.comment}”</blockquote>
            <figcaption className="mt-2 text-sm text-soft">{t.name}</figcaption>
          </div>
        </figure>
      ))}
    </div>
  ),
  post: () => (
    <div>
      <p className="font-display text-2xl leading-snug sm:text-3xl">Have a role, a project or a question? Send it over.</p>
      <a href={`mailto:${profile.email}`} className="text-link mt-5 break-all text-lg">
        {profile.email}
      </a>
      <div className="mt-7 flex flex-wrap gap-3">
        <a href={profile.resume} {...external} className="btn btn-hot">
          Read my résumé
        </a>
        <a href={profile.linkedin} {...external} className="btn btn-line">
          <FaLinkedin aria-hidden /> LinkedIn
        </a>
        <a href={profile.github} {...external} className="btn btn-line">
          <FaGithub aria-hidden /> GitHub
        </a>
        <a href={profile.whatsapp} {...external} className="btn btn-line">
          <FaWhatsapp aria-hidden /> WhatsApp
        </a>
      </div>
    </div>
  ),
};

/** The inside of a building, shown over the town. */
export function Room({ id, onClose }: { id: PlaceId | null; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const place = places.find((p) => p.id === id);
  const Inside = id && rooms[id];

  useEffect(() => {
    if (id) dialog.current?.showModal();
  }, [id]);

  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      aria-label={place && `${place.name}: ${place.about}`}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && close()}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(54rem,calc(100vw-1.5rem))] overscroll-contain rounded-2xl border-2 border-lamp bg-panel text-text backdrop:bg-deep/75"
    >
      {place && Inside && (
        <div className="p-5 sm:p-8">
          <div className="mb-6 flex items-center justify-between gap-4">
            <h2>
              <span className="block font-game text-2xl leading-none font-normal text-lamp">{place.name}</span>
              <span className="text-3xl font-bold tracking-tight">{place.about}</span>
            </h2>
            <button type="button" onClick={close} aria-label="Back to town" className="btn btn-line w-11 px-0">
              <FaTimes aria-hidden />
            </button>
          </div>
          <Inside />
          {id === "arcade" && (
            <div className="mt-8">
              <h3 className="text-xl font-bold">Games on this page</h3>
              <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {games.map((g) => (
                  <li key={g.id}>
                    <a
                      href={`#play-${g.id}`}
                      onClick={close}
                      className="block h-full rounded-lg border border-line bg-raised px-3 py-2 hover:border-lamp"
                    >
                      <span className="block font-semibold">{g.title}</span>
                      <span className="block text-sm text-soft">{g.about}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-5">
            <button type="button" onClick={close} className="btn btn-line">
              Back to town
            </button>
            <a href={place.anchor} onClick={close} className="text-link">
              See this on the page
            </a>
          </div>
        </div>
      )}
    </dialog>
  );
}
