"use client";

import { useEffect, useState } from "react";
import { FaCheck, FaLock, FaMicrosoft, FaPause } from "react-icons/fa";
import { ira } from "@/lib/data";
import { cn } from "@/lib/utils";
import { GuardGame } from "./games/guard";
import { IraShots } from "./ira-shots";

const stages = [
  { name: "Hear", text: "Speech becomes text on the PC, in English, Hindi or Bengali." },
  { name: "Recognise", text: "The voice is compared with the owner's voiceprint." },
  { name: "Weigh", text: "The action gets a risk rating before anything runs." },
  { name: "Act", text: "Safe actions run, and are recorded so they can be undone." },
];

const scenarios = [
  {
    label: "“Open my project folder”",
    stopsAt: 3,
    result: "Done. The folder opens straight away because opening it can't harm anything.",
    state: "done",
  },
  {
    label: "“Delete the old builds”",
    stopsAt: 2,
    result: "Paused. Deleting files is risky, so Ira asks for confirmation first.",
    state: "paused",
  },
  {
    label: "A stranger says “Unlock”",
    stopsAt: 1,
    result: "Refused. The voice doesn't match the owner, so nothing runs.",
    state: "locked",
  },
] as const;

const icons = { done: FaCheck, paused: FaPause, locked: FaLock };

export function Ira() {
  const [selected, setSelected] = useState(0);
  const [stage, setStage] = useState(3);
  const scenario = scenarios[selected];
  const finished = stage >= scenario.stopsAt;
  const Icon = icons[scenario.state];

  useEffect(() => {
    if (finished) return;
    const timer = setTimeout(() => setStage((s) => s + 1), 650);
    return () => clearTimeout(timer);
  }, [stage, finished]);

  const run = (index: number) => {
    setSelected(index);
    setStage(0);
  };

  return (
    <section id="ira" className="border-y border-line/60 bg-[radial-gradient(60rem_40rem_at_85%_50%,rgb(200_40_170/0.22),transparent)] bg-panel py-20 sm:py-28">
      <div className="wrap grid items-center gap-x-20 gap-y-14 lg:grid-cols-2">
        <div className="min-w-0">
          <h2 className="section-title max-w-[14ch]">Ira does what you say, if it&apos;s really you.</h2>
          <p className="mt-6 max-w-[58ch] text-lg leading-relaxed text-soft">
            Ira is my voice assistant for Windows. It opens apps, controls the PC and answers questions.
            Speech is understood on your own computer, with no account, ads or tracking.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a href={ira.store} target="_blank" rel="noopener noreferrer" className="btn btn-hot">
              <FaMicrosoft aria-hidden /> Get Ira
            </a>
            <a href={ira.repo} target="_blank" rel="noopener noreferrer" className="text-link">
              Release history
            </a>
          </div>
        </div>

        <IraShots className="min-w-0" />

        <div className="min-w-0 lg:col-span-2">
          <div>
            <h3 className="text-xl font-bold">Try a command</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {scenarios.map((s, i) => (
                <button
                  key={s.label}
                  type="button"
                  aria-pressed={i === selected}
                  onClick={() => run(i)}
                  className={cn(
                    "min-h-11 rounded-lg border px-4 text-left transition-colors",
                    i === selected ? "border-hot bg-hot text-deep" : "border-line hover:border-iris",
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <ol className="mt-7 grid gap-x-6 gap-y-5 sm:grid-cols-4">
              {stages.map((s, i) => {
                const reached = i <= stage;
                const stopped = finished && i === scenario.stopsAt && scenario.state !== "done";
                return (
                  <li key={s.name} className={cn("transition-opacity duration-300", !reached && "opacity-45")}>
                    <div className="h-1 overflow-hidden rounded-full bg-line">
                      <div
                        className={cn(
                          "h-full origin-left transition-transform duration-500",
                          stopped ? "bg-hot" : "bg-iris",
                          reached ? "scale-x-100" : "scale-x-0",
                        )}
                      />
                    </div>
                    <p className="mt-3 font-semibold">{s.name}</p>
                    <p className="mt-1 text-sm leading-snug text-soft">{s.text}</p>
                  </li>
                );
              })}
            </ol>

            <p aria-live="polite" className="mt-6 flex min-h-14 items-start gap-3 text-lg">
              {finished && (
                <>
                  <Icon aria-hidden className={cn("mt-1.5 shrink-0", scenario.state === "done" ? "text-iris" : "text-hot")} />
                  {scenario.result}
                </>
              )}
            </p>
            <p className="text-sm text-soft">A simplified walkthrough of how Ira decides, not the app itself.</p>
          </div>
        </div>
      </div>
      <div className="wrap">
        <GuardGame />
      </div>
    </section>
  );
}
