"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FaMoon, FaStar, FaSun, FaUser } from "react-icons/fa";
import { effects } from "@/lib/music";
import { collect, dayStore, lookStore, places, stars, useTown, visit, type PlaceId } from "@/lib/town";
import { cn } from "@/lib/utils";
import type { Facing } from "./art";
import { createTown, type TownEngine } from "./engine";
import { Room } from "./rooms";
import { Wardrobe } from "./wardrobe";

const arrows: Record<string, Facing> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
};
const letters: Record<string, Facing> = { w: "up", a: "left", s: "down", d: "right" };

interface Talk {
  name: string;
  lines: string[];
}

const control = "btn border border-line bg-deep/90 hover:border-iris";

export function Town() {
  const { lit, starsFound, complete } = useTown();
  const day = dayStore.useValue();
  const look = lookStore.useValue();
  const [talk, setTalk] = useState<Talk | null>(null);
  const [dressing, setDressing] = useState(false);
  const hint = useRef<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [room, setRoom] = useState<PlaceId | null>(null);
  const section = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labels = useRef(new Map<PlaceId, HTMLElement>());
  const town = useRef<TownEngine | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = createTown(canvas, labels.current, {
      onEnter(id) {
        visit(id);
        setTalk(null);
        setRoom(id);
        effects.door();
      },
      onTalk(person) {
        const extra = person.id !== "gardener" ? [] : [hint.current ?? "You found every star. That crown suits you."];
        setTalk({ name: person.name, lines: [...person.lines, ...extra] });
        effects.talk();
      },
      onStar(star) {
        collect(star.id);
        setTalk({ name: "You found a star", lines: [star.fact] });
        effects.star();
      },
      onStep: () => effects.step(),
    });
    town.current = engine;
    return () => engine.destroy();
  }, []);

  useEffect(() => town.current?.setLit(lit), [lit]);
  useEffect(() => town.current?.setPlaying(playing), [playing]);
  useEffect(() => town.current?.setLook(look), [look]);
  useEffect(() => town.current?.setDay(day), [day]);
  useEffect(() => {
    town.current?.setStars(starsFound);
    const missing = stars.find((s) => !starsFound.includes(s.id));
    hint.current = missing ? `${stars.length - starsFound.length} stars fell on the town. I saw one land ${missing.hint}.` : null;
    if (starsFound.length === stars.length - 1) hint.current = `One star is left. It landed ${missing?.hint}.`;
  }, [starsFound]);

  const nextLine = useCallback(() => {
    effects.talk();
    setTalk((t) => (t && t.lines.length > 1 ? { ...t, lines: t.lines.slice(1) } : null));
  }, []);

  const play = useCallback(() => {
    setPlaying(true);
    canvasRef.current?.focus({ preventScroll: true });
  }, []);

  const talking = talk !== null;

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]")) return;
      const focused = document.activeElement === canvasRef.current;
      // Arrow keys keep scrolling the page until the visitor chooses to play.
      const direction = (focused && arrows[e.key]) || letters[e.key.toLowerCase()];
      if (direction) {
        const typing = document.activeElement?.closest("input, textarea, select");
        const box = section.current?.getBoundingClientRect();
        if (typing || !box || box.bottom < window.innerHeight * 0.4) return;
        e.preventDefault();
        if (e.repeat) return;
        play();
        setTalk(null);
        town.current?.press(direction);
      } else if (focused && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        if (e.repeat) return;
        if (talking) nextLine();
        else town.current?.knock();
      } else if (focused && e.key === "Escape") {
        canvasRef.current?.blur();
      }
    };
    const onUp = (e: KeyboardEvent) => {
      const direction = arrows[e.key] ?? letters[e.key.toLowerCase()];
      if (direction) town.current?.release(direction);
    };
    const stop = () => town.current?.release();
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", stop);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", stop);
    };
  }, [play, talking, nextLine]);

  const travel = (id: PlaceId) => {
    play();
    setTalk(null);
    town.current?.goTo(id);
  };

  return (
    <section
      ref={section}
      id="top"
      aria-label="Explore the town"
      className="relative mt-16 h-[calc(100svh-4rem)] min-h-[34rem] overflow-clip border-b border-line/60"
    >
      <canvas
        ref={canvasRef}
        tabIndex={0}
        role="application"
        aria-label="Map of the town. Walk with the arrow keys, or use the place buttons after this map."
        onBlur={() => town.current?.release()}
        onClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          play();
          setTalk(null);
          town.current?.tap(e.clientX - box.left, e.clientY - box.top);
        }}
        className="absolute inset-0 h-full w-full cursor-pointer [image-rendering:pixelated] focus-visible:-outline-offset-2"
      />

      <div aria-hidden className={cn("pointer-events-none transition-opacity duration-500", !playing && "max-lg:opacity-0")}>
        {places.map((p) => (
          <span
            key={p.id}
            ref={(el) => {
              if (el) labels.current.set(p.id, el);
              else labels.current.delete(p.id);
            }}
            className={cn(
              "absolute top-0 left-0 rounded-md px-2 py-0.5 text-center font-game text-xl leading-none whitespace-nowrap transition-colors duration-500",
              lit.includes(p.id) ? "bg-lamp text-deep" : "bg-deep/85 text-text",
            )}
          >
            {p.name}
          </span>
        ))}
      </div>

      <div
        inert={playing}
        className={cn(
          "pointer-events-none absolute inset-0 flex items-end bg-linear-to-t from-deep from-50% via-deep/85 via-65% to-transparent to-80% pb-28 transition-opacity duration-500 lg:items-center lg:bg-linear-to-r lg:from-deep lg:from-25% lg:via-deep/80 lg:via-45% lg:to-70% lg:pb-20",
          playing && "opacity-0",
        )}
      >
        <div className="wrap">
          <h1 className="max-w-[8ch] text-[clamp(3rem,7.5vw,6.5rem)] font-extrabold leading-[0.92] tracking-[-0.04em]">
            Take a walk through my work.
          </h1>
          <p className="mt-5 max-w-[40ch] text-lg leading-relaxed text-soft lg:mt-7 lg:text-xl">
            <strong className="font-semibold text-text">
              I&apos;m Rahul Ghosh, a full-stack and AI engineer in Bhubaneswar.
            </strong>{" "}
            Step into a building to see what I&apos;ve made, and switch its lights on.
          </p>
          <div className={cn("mt-6 flex flex-wrap gap-3 lg:mt-8", !playing && "[&>*]:pointer-events-auto")}>
            <button type="button" onClick={play} className="btn btn-hot">
              Start walking
            </button>
            <a href="#ira" className="btn btn-line bg-deep/70">
              Read it as a page
            </a>
          </div>
        </div>
      </div>

      <div className="absolute top-3 right-3 flex gap-2">
        <button type="button" onClick={() => setDressing(true)} className={cn(control, "max-sm:w-11 max-sm:px-0")}>
          <FaUser aria-hidden /> <span className="max-sm:sr-only">Character</span>
        </button>
        <button
          type="button"
          onClick={() => dayStore.set(!day)}
          aria-label={day ? "Switch to night" : "Switch to day"}
          title={day ? "Switch to night" : "Switch to day"}
          className={cn(control, "w-11 px-0")}
        >
          {day ? <FaMoon aria-hidden /> : <FaSun aria-hidden />}
        </button>
      </div>

      {playing && (
        <p className="pointer-events-none absolute top-3 left-3 flex min-h-11 items-center gap-2 rounded-lg bg-deep/90 px-3">
          <FaStar aria-hidden className="text-lamp" />
          <span>
            {starsFound.length} of {stars.length}
            <span className="sr-only"> stars found</span>
          </span>
        </p>
      )}

      <div className="absolute inset-x-0 bottom-0 bg-deep/90 py-3">
        <div aria-live="polite">
          {talk && (
            <div className="absolute bottom-full left-1/2 mb-3 w-[min(38rem,calc(100%-1.5rem))] -translate-x-1/2 rounded-xl border-2 border-lamp bg-panel p-4 sm:p-5">
              <p className="font-game text-2xl leading-none text-lamp">{talk.name}</p>
              <div className="mt-2 flex items-end justify-between gap-4">
                <p className="text-lg leading-snug">{talk.lines[0]}</p>
                <button
                  type="button"
                  onClick={() => {
                    nextLine();
                    canvasRef.current?.focus({ preventScroll: true });
                  }}
                  className="btn btn-line shrink-0"
                >
                  {talk.lines.length > 1 ? "Next" : "Close"}
                </button>
              </div>
            </div>
          )}
        </div>
        {playing && !talk && (
          <p aria-live="polite" className="absolute bottom-full left-1/2 mb-3 w-max max-w-[calc(100%-2rem)] -translate-x-1/2 rounded-lg bg-deep/90 px-4 py-2 text-center">
            {complete ? (
              <>
                Every light is on. Thanks for visiting.{" "}
                <a href="#contact" className="font-semibold text-hot underline underline-offset-4">
                  Write to me
                </a>
              </>
            ) : lit.length ? (
              `${lit.length} of ${places.length} buildings lit`
            ) : (
              <>
                <span className="max-md:hidden pointer-coarse:hidden">Walk with the arrow keys or WASD, or click where you want to go</span>
                <span className="hidden max-md:inline pointer-coarse:inline">Tap a building or a person to walk there</span>
              </>
            )}
          </p>
        )}
        <nav aria-label="Places in the town" className="overflow-x-auto [scrollbar-width:none]">
          <ul className="mx-auto flex w-max gap-2 px-4">
            {places.map((p) => {
              const on = lit.includes(p.id);
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => travel(p.id)}
                    className={cn(
                      "min-h-12 rounded-lg border px-3.5 py-1.5 text-left leading-tight transition-colors duration-500",
                      on ? "border-lamp bg-lamp text-deep" : "border-line bg-panel hover:border-iris",
                    )}
                  >
                    <span className="block text-sm font-semibold whitespace-nowrap">{p.about}</span>
                    <span className={cn("block text-xs whitespace-nowrap", on ? "text-deep/80" : "text-soft")}>
                      {p.name}
                      {on && <span className="sr-only">, visited</span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <Wardrobe
        open={dressing}
        onClose={() => {
          setDressing(false);
          play();
        }}
      />

      <Room
        id={room}
        onClose={() => {
          setRoom(null);
          canvasRef.current?.focus({ preventScroll: true });
        }}
      />
    </section>
  );
}
