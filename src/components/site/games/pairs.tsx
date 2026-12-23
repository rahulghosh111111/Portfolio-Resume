"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { projects } from "@/lib/data";
import { saveScore, shuffle } from "@/lib/games";
import { effects } from "@/lib/music";
import { cn } from "@/lib/utils";
import { GameFrame, type Phase } from "./frame";

const PAIRS = 6;
const pictured = projects.filter((p) => p.image);

interface Card {
  name: string;
  /** Missing on the card that shows the project's name. */
  image?: string;
}

const deal = (pool: typeof pictured): Card[] =>
  pool.slice(0, PAIRS).flatMap((p) => [{ name: p.name, image: p.image }, { name: p.name }]);

export function PairsGame() {
  const [phase, setPhase] = useState<Phase>("ready");
  const [cards, setCards] = useState(() => deal(pictured));
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [streak, setStreak] = useState(0);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (phase !== "playing") return;
    const timer = setInterval(() => setSeconds((v) => v + 1), 1000);
    return () => clearInterval(timer);
  }, [phase]);

  // Leave a wrong pair open long enough to remember it.
  useEffect(() => {
    if (open.length < 2) return;
    const timer = setTimeout(() => setOpen([]), 1000);
    return () => clearTimeout(timer);
  }, [open]);

  const play = () => {
    setCards(shuffle(deal(shuffle(pictured))));
    setOpen([]);
    setFound([]);
    setMoves(0);
    setStreak(0);
    setSeconds(0);
    setPhase("playing");
  };

  const flip = (index: number) => {
    if (phase !== "playing" || open.length === 2 || open.includes(index)) return;
    effects.cue("tick");
    if (!open.length) return setOpen([index]);
    const total = moves + 1;
    setMoves(total);
    if (cards[open[0]].name !== cards[index].name) {
      setStreak(0);
      return setOpen([open[0], index]);
    }
    setStreak(streak + 1);
    effects.cue("good", streak);
    const next = [...found, cards[index].name];
    setFound(next);
    setOpen([]);
    if (next.length === PAIRS) {
      saveScore("pairs", total, true);
      setPhase("won");
    }
  };

  return (
    <GameFrame
      id="pairs"
      accent="var(--color-iris)"
      how="Match each project's screenshot with its name, in as few moves as you can. Remember what you've seen, and matches in a row build a streak."
      controls="Click or tap two cards at a time."
      phase={phase}
      score={moves}
      unit="moves"
      result={moves ? (PAIRS / moves) * 1.35 : 0}
      hud={
        <>
          {streak > 1 && <span className="font-game text-2xl leading-none text-iris">Streak x{streak}</span>}
          <span className="font-game text-2xl leading-none text-soft tabular-nums">
            {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
          </span>
        </>
      }
      ending={`All six matched in ${seconds} seconds. You know my work now.`}
      onPlay={play}
      onQuit={() => setPhase("ready")}
    >
      <div className="grid h-full place-items-center bg-[radial-gradient(circle_at_50%_40%,#33206b,transparent_70%)] p-3 sm:p-6">
        <div className="grid h-full max-h-[52rem] w-full max-w-6xl grid-cols-3 grid-rows-4 gap-2 [perspective:80rem] sm:gap-4 landscape:grid-cols-4 landscape:grid-rows-3">
          {cards.map((card, i) => {
            const matched = found.includes(card.name);
            const up = matched || open.includes(i);
            return (
              <button
                key={i}
                type="button"
                disabled={matched}
                onClick={() => flip(i)}
                aria-label={up ? `${card.name}${card.image ? ", screenshot" : ""}` : `Card ${i + 1}, face down`}
                className={cn(
                  "relative min-h-0 rounded-xl transition-transform duration-500 [transform-style:preserve-3d]",
                  up ? "[transform:rotateY(180deg)]" : "hover:[transform:rotateY(14deg)_translateY(-4px)]",
                )}
              >
                <span
                  aria-hidden
                  className="absolute inset-0 grid place-items-center rounded-xl border-2 border-iris/50 bg-[repeating-linear-gradient(45deg,#2a1b4d_0_10px,#241643_10px_20px)] font-game text-5xl text-iris [backface-visibility:hidden] sm:text-7xl"
                >
                  ?
                </span>
                <span
                  className={cn(
                    "absolute inset-0 grid place-items-center overflow-hidden rounded-xl border-2 bg-raised transition-shadow duration-500 [backface-visibility:hidden] [transform:rotateY(180deg)]",
                    matched ? "border-[#5ff0b0] shadow-[0_0_2rem_#5ff0b066]" : "border-iris",
                  )}
                >
                  {/* Kept out until turned, so the page source doesn't give the answer away. */}
                  {up && card.image && (
                    <Image src={card.image} alt="" fill sizes="(orientation: landscape) 18rem, 33vw" className="object-cover object-top" />
                  )}
                  {up && !card.image && <span className="px-1 text-center font-display text-base leading-tight font-bold sm:text-3xl">{card.name}</span>}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </GameFrame>
  );
}
