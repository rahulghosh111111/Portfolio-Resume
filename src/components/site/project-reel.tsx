"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { FaArrowLeft, FaArrowRight, FaExternalLinkAlt, FaGithub } from "react-icons/fa";
import type { Project } from "@/lib/types";
import { cn } from "@/lib/utils";

const external = { target: "_blank", rel: "noopener noreferrer" };

/** How far the page scrolls for each pixel the projects move. */
const PACE = 0.7;

// Smaller screens, and people who prefer less motion, get a plain row to swipe.
// Keep in step with the reel-pinned variant in globals.css.
const PINNED = "(min-width: 72rem) and (min-height: 39rem) and (prefers-reduced-motion: no-preference)";

function usePinned() {
  return useSyncExternalStore(
    (listener) => {
      const query = window.matchMedia(PINNED);
      query.addEventListener("change", listener);
      return () => query.removeEventListener("change", listener);
    },
    () => window.matchMedia(PINNED).matches,
    () => false,
  );
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="grid h-full content-start overflow-hidden rounded-2xl border border-line bg-panel lg:grid-cols-[7fr_5fr] lg:content-stretch">
      {project.image && (
        <div className="relative aspect-video bg-raised lg:aspect-auto lg:min-h-[25rem]">
          <Image
            src={project.image}
            alt={`Screenshot of ${project.name}`}
            fill
            sizes="(min-width: 1024px) 38rem, 88vw"
            className="object-cover object-top"
          />
        </div>
      )}
      {project.flow && (
        <ol
          aria-label={`How ${project.name} works`}
          className="grid aspect-video content-center bg-linear-to-br from-raised to-panel px-6 sm:px-12 sm:text-xl lg:aspect-auto lg:min-h-[25rem]"
        >
          {project.flow.map((step, i) => (
            <li key={step} className="relative flex items-center gap-5 py-2 sm:py-3.5">
              {i > 0 && <span aria-hidden className="absolute bottom-1/2 left-[5px] h-full w-0.5 bg-line" />}
              <span
                aria-hidden
                className={cn(
                  "relative size-3 shrink-0 rounded-full",
                  i === project.flow!.length - 1 ? "bg-hot" : "bg-iris",
                )}
              />
              {step}
            </li>
          ))}
        </ol>
      )}
      <div className="flex flex-col justify-center p-5 sm:p-8">
        <h3 className="text-3xl font-bold tracking-tight sm:text-4xl">{project.name}</h3>
        <p className="mt-2 text-lg leading-snug">{project.summary}</p>
        <p className="mt-3 leading-relaxed text-soft">{project.detail}</p>
        {project.note && <p className="mt-2 text-sm text-soft">{project.note}</p>}
        {project.stack.length > 0 && <p className="mt-4 text-iris">{project.stack.join(", ")}</p>}
        <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          {project.live && (
            <a href={project.live} {...external} className="text-link" aria-label={`Open ${project.name}`}>
              <FaExternalLinkAlt aria-hidden className="text-sm" /> Open it
            </a>
          )}
          {project.repo && (
            <a href={project.repo} {...external} className="text-link" aria-label={`${project.name} code on GitHub`}>
              <FaGithub aria-hidden /> Code
            </a>
          )}
        </p>
      </div>
    </article>
  );
}

/**
 * Projects in one row that moves right to left. On large screens the row stays in
 * place while scrolling the page moves it; elsewhere it is an ordinary sideways scroll.
 */
export function ProjectReel({ projects, children }: { projects: Project[]; children: React.ReactNode }) {
  const pinned = usePinned();
  const outer = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  const pageStart = useCallback(() => outer.current!.getBoundingClientRect().top + window.scrollY, []);

  useEffect(() => {
    const node = row.current;
    if (!node) return;

    // Where the page last put the row, to tell that apart from the visitor moving it.
    let placed = -1;
    const fromPage = () => {
      const x = Math.min(node.scrollWidth - node.clientWidth, Math.max(0, (window.scrollY - pageStart()) / PACE));
      placed = x;
      if (Math.abs(node.scrollLeft - x) > 1) node.scrollLeft = x;
    };
    const onRow = () => {
      const cards = [...node.querySelectorAll("li[data-card]")] as HTMLElement[];
      const step = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : 1;
      const atEnd = node.scrollLeft >= node.scrollWidth - node.clientWidth - 2;
      setCurrent(atEnd ? cards.length - 1 : Math.min(cards.length - 1, Math.round(node.scrollLeft / step)));
      if (!pinned || Math.abs(node.scrollLeft - placed) <= 2) return;
      // Tabbing to a link or swiping sideways moves the row itself, so the page has to follow.
      const start = pageStart();
      const y = start + node.scrollLeft * PACE;
      const inside = window.scrollY >= start && window.scrollY <= start + (node.scrollWidth - node.clientWidth) * PACE;
      if (inside) window.scrollTo({ top: y, behavior: "instant" });
    };

    node.addEventListener("scroll", onRow, { passive: true });
    if (pinned) {
      fromPage();
      window.addEventListener("scroll", fromPage, { passive: true });
      window.addEventListener("resize", fromPage);
    }
    return () => {
      node.removeEventListener("scroll", onRow);
      window.removeEventListener("scroll", fromPage);
      window.removeEventListener("resize", fromPage);
    };
  }, [pinned, pageStart]);

  // A new filter starts again from the first project.
  const names = projects.map((p) => p.name).join();
  const shownNames = useRef(names);
  useEffect(() => {
    if (shownNames.current === names) return;
    shownNames.current = names;
    if (pinned) {
      if (window.scrollY > pageStart()) window.scrollTo({ top: pageStart(), behavior: "instant" });
    } else row.current?.scrollTo({ left: 0, behavior: "instant" });
  }, [names, pinned, pageStart]);

  const go = (index: number) => {
    const node = row.current!;
    const cards = [...node.querySelectorAll("li[data-card]")] as HTMLElement[];
    const x = Math.min(node.scrollWidth - node.clientWidth, cards[index].offsetLeft - cards[0].offsetLeft);
    if (pinned) window.scrollTo({ top: pageStart() + x * PACE, behavior: "smooth" });
    else node.scrollTo({ left: x, behavior: "smooth" });
  };

  return (
    <div ref={outer} className="reel" style={{ "--count": projects.length, "--pace": PACE } as React.CSSProperties}>
      <div className="reel-pinned:sticky reel-pinned:top-0 reel-pinned:flex reel-pinned:h-svh reel-pinned:flex-col reel-pinned:justify-center reel-pinned:overflow-hidden reel-pinned:pt-16">
        <div className="wrap reel-pinned:flex reel-pinned:items-center reel-pinned:justify-between">{children}</div>

        <div
          ref={row}
          role="region"
          aria-label="Projects, scroll sideways"
          tabIndex={0}
          className="relative mt-8 snap-x snap-mandatory scroll-px-(--reel-edge) overflow-x-auto overflow-y-hidden [scrollbar-width:none] focus-visible:-outline-offset-2 reel-pinned:mt-6 reel-pinned:snap-none"
        >
          <ul className="flex w-max gap-(--gap) px-(--reel-edge)">
            {projects.map((p) => (
              <li key={p.name} data-card className="w-(--card) snap-start">
                <ProjectCard project={p} />
              </li>
            ))}
          </ul>
        </div>

        <div className="wrap mt-5 flex w-full items-center gap-4">
          <div aria-hidden className="h-1 flex-1 overflow-hidden rounded-full bg-line">
            <div
              className="h-full origin-left bg-hot transition-transform duration-200"
              style={{ transform: `scaleX(${(current + 1) / projects.length})` }}
            />
          </div>
          <p className="tabular-nums text-soft">
            {current + 1} of {projects.length}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              aria-label="Previous project"
              disabled={current === 0}
              onClick={() => go(current - 1)}
              className="btn btn-line w-11 px-0 disabled:opacity-40"
            >
              <FaArrowLeft aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Next project"
              disabled={current >= projects.length - 1}
              onClick={() => go(current + 1)}
              className="btn btn-line w-11 px-0 disabled:opacity-40"
            >
              <FaArrowRight aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
