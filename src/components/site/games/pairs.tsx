"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { projects } from "@/lib/data";
import { saveScore, shuffle } from "@/lib/games";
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
    setPhase("playing");
  };

  const flip = (index: number) => {
    if (phase !== "playing" || open.length === 2 || open.includes(index)) return;
    if (!open.length) return setOpen([index]);
    const total = moves + 1;
    setMoves(total);
    if (cards[open[0]].name !== cards[index].name) return setOpen([open[0], index]);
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
      how="Turn over two cards at a time. Match each project's screenshot with its name in as few moves as you can."
      phase={phase}
      score={moves}
      unit="moves"
      ending={`All six matched in ${moves} moves. You know my work now.`}
      onPlay={play}
    >
      <div className="grid grid-cols-3 gap-2 sm:gap-3 md:grid-cols-4">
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
                "relative grid aspect-[4/3] place-items-center overflow-hidden rounded-lg border-2 transition-[border-color,background-color,opacity] duration-300 md:aspect-video",
                matched ? "border-[#5ff0b0] opacity-70" : up ? "border-iris bg-raised" : "border-line bg-panel hover:border-iris",
              )}
            >
              {!up && <span aria-hidden className="font-game text-4xl text-line">?</span>}
              {up && card.image && (
                <Image src={card.image} alt="" fill sizes="(min-width: 48rem) 18rem, 33vw" className="object-cover object-top" />
              )}
              {up && !card.image && <span className="px-1 text-center leading-tight font-bold sm:text-xl">{card.name}</span>}
            </button>
          );
        })}
      </div>
    </GameFrame>
  );
}
