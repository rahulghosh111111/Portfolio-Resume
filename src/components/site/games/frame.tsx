"use client";

import { useEffect, useRef } from "react";
import { enterGame, leaveGame } from "@/lib/music";
import { useBest, games, type GameId } from "@/lib/games";
import { cn } from "@/lib/utils";

export type Phase = "ready" | "playing" | "lost" | "won";

interface FrameProps {
  id: GameId;
  how: string;
  phase: Phase;
  score: number;
  /** What the number counts, for example "blocks". */
  unit: string;
  /** Shown over the board once a round ends. */
  ending?: string;
  onPlay: () => void;
  accent: string;
  children: React.ReactNode;
  className?: string;
}

/** Shared shell: title, instructions, score, and the start and end screens. */
export function GameFrame({ id, how, phase, score, unit, ending, onPlay, accent, children, className }: FrameProps) {
  const best = useBest(id);
  const game = games.find((g) => g.id === id)!;
  const section = useRef<HTMLElement>(null);

  // The game has its own music for as long as it is being played and on screen.
  useEffect(() => {
    const node = section.current;
    if (phase !== "playing" || !node) return;
    const view = new IntersectionObserver(([entry]) => (entry.isIntersecting ? enterGame(id) : leaveGame(id)));
    view.observe(node);
    return () => {
      view.disconnect();
      leaveGame(id);
    };
  }, [phase, id]);

  const over = phase === "won" || phase === "lost";

  return (
    <section
      ref={section}
      id={`play-${id}`}
      aria-label={`Game: ${game.title}`}
      style={{ "--accent": accent } as React.CSSProperties}
      className={cn("mt-20 rounded-2xl border-2 border-(--accent) bg-deep p-4 sm:p-6", className)}
    >
      <div className="flex items-start justify-between gap-6">
        <div>
          <h3 className="font-game text-4xl leading-none font-normal text-(--accent)">{game.title}</h3>
          <p className="mt-2 max-w-[58ch] text-soft">{how}</p>
        </div>
        <p className="shrink-0 text-right">
          <span className="block font-game text-4xl leading-none">{score}</span>
          <span className="text-sm text-soft">{unit}</span>
          {best !== undefined && <span className="block text-sm text-soft">best {best}</span>}
        </p>
      </div>
      <div className="relative mt-5">
        {children}
        {phase !== "playing" && (
          <div className="absolute inset-0 grid place-content-center justify-items-center gap-5 rounded-xl bg-deep/80 p-5 text-center">
            <p aria-live="polite" className={cn("max-w-[34ch] text-xl leading-snug font-semibold", !over && "sr-only")}>
              {over ? ending : "Ready"}
            </p>
            <button type="button" onClick={onPlay} className="btn btn-hot min-w-32 text-lg">
              {over ? "Play again" : "Play"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
