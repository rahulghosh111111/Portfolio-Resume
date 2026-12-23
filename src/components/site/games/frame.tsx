"use client";

import { useEffect, useRef } from "react";
import { FaPlay, FaTimes } from "react-icons/fa";
import { effects, enterGame, leaveGame } from "@/lib/music";
import { useBest, games, type GameId } from "@/lib/games";
import { SoundToggle } from "../music-button";
import { Confetti } from "./confetti";
import { Emblem } from "./emblem";

export type Phase = "ready" | "playing" | "lost" | "won";

interface FrameProps {
  id: GameId;
  how: string;
  /** Keys or gestures, shown on the start screen. */
  controls: string;
  phase: Phase;
  score: number;
  /** What the number counts, for example "blocks". */
  unit: string;
  /** Shown once a round ends. */
  ending: string;
  /** How well the round went, from 0 to 1. */
  result: number;
  onPlay: () => void;
  /** The visitor closed the game, perhaps in the middle of a round. */
  onQuit: () => void;
  accent: string;
  /** Extra numbers for the top bar, such as lives. */
  hud?: React.ReactNode;
  children: React.ReactNode;
}

const grade = (result: number) => (result >= 0.95 ? "S" : result >= 0.7 ? "A" : result >= 0.4 ? "B" : "C");

/** A slim banner on the page that opens the game on its own full screen. */
export function GameFrame(props: FrameProps) {
  const { id, how, controls, phase, score, unit, ending, result, onPlay, onQuit, accent, hud, children } = props;
  const best = useBest(id);
  const game = games.find((g) => g.id === id)!;
  const over = phase === "won" || phase === "lost";
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<HTMLButtonElement>(null);

  // The game has its own music for as long as a round lasts.
  useEffect(() => {
    if (phase === "won" || phase === "lost") {
      effects.cue(phase === "won" ? "win" : "lose");
      start.current?.focus();
    }
    if (phase !== "playing") return;
    enterGame(id);
    return () => leaveGame(id);
  }, [phase, id]);

  return (
    <section
      id={`play-${id}`}
      aria-label={`Game: ${game.title}`}
      style={{ "--accent": accent } as React.CSSProperties}
      className="mt-12"
    >
      <button
        type="button"
        aria-label={`Play ${game.title}: ${game.about}`}
        onClick={() => {
          dialog.current?.showModal();
          start.current?.focus();
        }}
        className="game-banner group flex w-full items-center gap-4 rounded-2xl border border-line p-3 text-left transition-colors hover:border-(--accent) sm:gap-6"
      >
        <span className="block h-15 w-20 shrink-0 overflow-hidden rounded-lg sm:h-18 sm:w-24">
          <Emblem id={id} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-game text-3xl leading-none text-(--accent) sm:text-4xl">{game.title}</span>
          <span className="mt-1 block leading-tight text-soft max-sm:text-sm">{game.about}</span>
        </span>
        {best !== undefined && (
          <span className="shrink-0 text-right leading-none text-soft max-sm:hidden">
            <span className="block font-game text-3xl leading-none text-text">{best}</span> best
          </span>
        )}
        <span className="btn btn-hot shrink-0 max-sm:w-11 max-sm:px-0 sm:mr-2">
          <FaPlay aria-hidden className="text-sm" /> <span className="max-sm:hidden">Play</span>
        </span>
      </button>

      <dialog
        ref={dialog}
        aria-label={game.title}
        onClose={onQuit}
        className="arcade m-0 h-dvh max-h-none w-screen max-w-none flex-col bg-deep text-text open:flex"
      >
        <div className="flex items-center gap-3 border-b border-line px-3 py-2 sm:gap-6 sm:px-6">
          <h3 className="font-game text-3xl leading-none font-normal text-(--accent) max-sm:sr-only sm:text-4xl">{game.title}</h3>
          <p className="flex items-baseline gap-2 sm:ml-auto">
            <span className="font-game text-4xl leading-none tabular-nums">{score}</span>
            <span className="text-sm text-soft">{unit}</span>
          </p>
          <div className="flex min-w-0 flex-1 items-center justify-end gap-3 text-sm sm:flex-none">{hud}</div>
          <SoundToggle />
          <button type="button" aria-label="Close game" onClick={() => dialog.current?.close()} className="btn btn-line w-11 shrink-0 px-0">
            <FaTimes aria-hidden />
          </button>
        </div>

        <div className="arcade-stage relative min-h-0 flex-1 overflow-hidden">
          <div inert={phase !== "playing"} className="h-full">
            {children}
          </div>
          {phase === "won" && <Confetti />}
          {phase !== "playing" && (
            <div className="absolute inset-0 grid place-content-center justify-items-center gap-5 overflow-y-auto bg-deep/92 p-6 text-center">
              {over ? (
                <>
                  <p className="arcade-grade grid size-28 place-items-center rounded-2xl border-4 border-(--accent) font-game text-8xl leading-none text-(--accent)">
                    <span className="sr-only">Grade </span>
                    {grade(result)}
                  </p>
                  <p aria-live="polite" className="max-w-[30ch] text-2xl leading-snug font-semibold">
                    {ending}
                  </p>
                  <p className="text-lg text-soft">
                    {score} {unit}
                    {best !== undefined && `, best ${best}`}
                  </p>
                </>
              ) : (
                <>
                  <span className="block h-30 w-40 overflow-hidden rounded-2xl border-2 border-(--accent)">
                    <Emblem id={id} />
                  </span>
                  <p className="font-game text-6xl leading-none text-(--accent) sm:text-7xl">{game.title}</p>
                  <p className="max-w-[44ch] text-lg leading-relaxed">{how}</p>
                  <p className="max-w-[44ch] text-soft">{controls}</p>
                </>
              )}
              <div className="flex flex-wrap justify-center gap-3">
                <button ref={start} type="button" onClick={onPlay} className="btn btn-hot min-w-36 text-lg">
                  {over ? "Play again" : "Start"}
                </button>
                {over && (
                  <button type="button" onClick={() => dialog.current?.close()} className="btn btn-line text-lg">
                    Back to the page
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </dialog>
    </section>
  );
}
