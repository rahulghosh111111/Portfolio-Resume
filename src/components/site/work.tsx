"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import { FaExternalLinkAlt, FaGithub } from "react-icons/fa";
import { projects, roles, skills } from "@/lib/data";
import type { Project, Role } from "@/lib/types";
import { cn } from "@/lib/utils";
import { PairsGame } from "./games/pairs";
import { StackGame } from "./games/stack";
import { Tilt } from "./tilt";

const external = { target: "_blank", rel: "noopener noreferrer" };

function ProjectRow({ project, flip }: { project: Project; flip: boolean }) {
  return (
    <article
      className={cn(
        "grid items-center gap-8 py-12 sm:py-16 lg:gap-16",
        flip ? "lg:grid-cols-[7fr_5fr]" : "lg:grid-cols-[5fr_7fr]",
      )}
    >
      <div className={cn("min-w-0", flip && "lg:order-2")}>
        <h3 className="text-4xl font-bold tracking-tight sm:text-5xl">{project.name}</h3>
        <p className="mt-2 max-w-[48ch] text-xl leading-snug">{project.summary}</p>
        <p className="mt-3 max-w-[60ch] leading-relaxed text-soft">{project.detail}</p>
        {project.note && <p className="mt-2 max-w-[60ch] text-sm text-soft">{project.note}</p>}
        {project.stack.length > 0 && <p className="mt-5 text-iris">{project.stack.join(", ")}</p>}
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
      {project.image && (
        <Tilt className="min-w-0"><div className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-raised shadow-[0_2rem_6rem_-1rem_rgb(130_50_255/0.45)]">
          <Image
            src={project.image}
            alt={`Screenshot of ${project.name}`}
            fill
            sizes="(min-width: 1024px) 42rem, 100vw"
            className="object-cover object-top"
          />
        </div></Tilt>
      )}
      {project.flow && (
        <Tilt className="min-w-0"><ol
          aria-label={`How ${project.name} works`}
          className="rounded-2xl border border-line bg-linear-to-br from-raised to-panel px-6 py-7 text-lg shadow-[0_2rem_6rem_-1rem_rgb(130_50_255/0.45)] sm:px-10 sm:py-10 sm:text-xl"
        >
          {project.flow.map((step, i) => (
            <li key={step} className="relative flex items-center gap-5 py-3.5">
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
        </ol></Tilt>
      )}
    </article>
  );
}

export function Work() {
  const [role, setRole] = useState<Role | null>(null);
  const reduced = useReducedMotion();
  const shown = role ? projects.filter((p) => p.roles.includes(role)) : projects;
  const used = new Set(shown.flatMap((p) => p.stack));

  return (
    <section id="work" className="overflow-x-clip py-20 sm:py-28">
      <div className="wrap">
        <h2 className="section-title">Selected work</h2>

        <div className="mt-8 flex flex-wrap items-center gap-2" role="group" aria-label="Filter projects by role">
          <span className="mr-2 text-lg text-soft">I&apos;m hiring for</span>
          {[{ id: null, label: "Any role" }, ...roles].map((r) => (
            <button
              key={r.label}
              type="button"
              aria-pressed={role === r.id}
              onClick={() => setRole(r.id)}
              className={cn(
                "min-h-11 rounded-lg border px-4 font-medium transition-colors",
                role === r.id ? "border-hot bg-hot text-deep" : "border-line hover:border-iris",
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="sr-only">
          Showing {shown.length} projects
        </p>

        <div className="mt-4">
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((p, i) => (
              <motion.div
                key={p.name}
                layout={reduced ? false : "position"}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduced ? 0 : 0.3 }}
              >
                <ProjectRow project={p} flip={i % 2 === 1} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <PairsGame />

        <div id="tools" className="mt-20 border-t border-line pt-12">
          <h3 className="text-3xl font-bold tracking-tight">Tools I use</h3>
          <p className="mt-2 text-soft">Highlighted tools appear in the projects shown above.</p>
          <dl className="mt-7 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {skills.map((s) => (
              <div key={s.group}>
                <dt className="font-semibold">{s.group}</dt>
                {s.items.map((item) => {
                  const active = used.has(item) || used.has(item.replace(" API", ""));
                  return (
                    <dd key={item} className={cn("mt-2 transition-colors", active ? "text-hot" : "text-soft")}>
                      {item}
                    </dd>
                  );
                })}
              </div>
            ))}
          </dl>
        </div>
        <StackGame />
      </div>
    </section>
  );
}
