"use client";

import { useState } from "react";
import { projects, roles, skills } from "@/lib/data";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";
import { PairsGame } from "./games/pairs";
import { StackGame } from "./games/stack";
import { ProjectReel } from "./project-reel";

export function Work() {
  const [role, setRole] = useState<Role | null>(null);
  const shown = role ? projects.filter((p) => p.roles.includes(role)) : projects;
  const used = new Set(shown.flatMap((p) => p.stack));

  return (
    <section id="work" className="overflow-x-clip py-20 sm:py-28">
      <ProjectReel projects={shown}>
        <h2 className="section-title">Selected work</h2>

        <div className="mt-6 flex flex-wrap items-center gap-2 reel-pinned:mt-0" role="group" aria-label="Filter projects by role">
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
      </ProjectReel>

      <div className="wrap">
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
