"use client";

import { useRef, useState } from "react";
import { FaBackspace } from "react-icons/fa";
import { saveScore } from "@/lib/games";
import { effects } from "@/lib/music";
import { cn } from "@/lib/utils";
import { GameFrame, type Phase } from "./frame";

const words = [
  { answer: "HIRED", clue: "What I'd like to be." },
  { answer: "STACK", clue: "I work on the full one." },
  { answer: "QUERY", clue: "What you send a database." },
  { answer: "VOICE", clue: "What Ira listens for." },
  { answer: "DEBUG", clue: "Half of every project." },
  { answer: "AGENT", clue: "MILTON is one." },
  { answer: "CLOUD", clue: "Where the servers live." },
  { answer: "MERGE", clue: "How a pull request ends." },
];
const TRIES = 6;
const rows = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];

type Mark = "hit" | "near" | "miss";

function score(guess: string, answer: string): Mark[] {
  const left = [...answer];
  const marks: Mark[] = [...guess].map((letter, i) => {
    if (letter !== answer[i]) return "miss";
    left[i] = "";
    return "hit";
  });
  return marks.map((mark, i) => {
    const spot = mark === "hit" ? -1 : left.indexOf(guess[i]);
    if (spot < 0) return mark;
    left[spot] = "";
    return "near";
  });
}

const paint: Record<Mark, string> = {
  hit: "border-[#5ff0b0] bg-[#5ff0b0] text-deep",
  near: "border-lamp bg-lamp text-deep",
  miss: "border-line bg-line text-text",
};
const spoken: Record<Mark, string> = { hit: "right place", near: "wrong place", miss: "not in the word" };

export function WordGame() {
  const [phase, setPhase] = useState<Phase>("ready");
  const [round, setRound] = useState(-1);
  const [guesses, setGuesses] = useState<string[]>([]);
  const [current, setCurrent] = useState("");
  const [refused, setRefused] = useState(0);
  const board = useRef<HTMLDivElement>(null);
  const { answer, clue } = words[Math.max(0, round) % words.length];

  const known = new Map<string, Mark>();
  for (const guess of guesses) {
    score(guess, answer).forEach((mark, i) => {
      const old = known.get(guess[i]);
      if (old !== "hit" && !(old === "near" && mark === "miss")) known.set(guess[i], mark);
    });
  }

  const press = (key: string) => {
    if (phase !== "playing") return;
    if (key === "Backspace") return setCurrent(current.slice(0, -1));
    if (key !== "Enter") {
      if (current.length < 5) effects.cue("tick");
      return setCurrent(current.length < 5 ? current + key : current);
    }
    if (current.length < 5) {
      effects.cue("bad");
      return setRefused(refused + 1);
    }
    const next = [...guesses, current];
    setGuesses(next);
    setCurrent("");
    effects.cue("good", score(current, answer).filter((m) => m === "hit").length);
    if (current === answer) {
      saveScore("word", next.length, true);
      setPhase("won");
    } else if (next.length === TRIES) setPhase("lost");
  };

  const ending =
    phase === "lost"
      ? `The word was ${answer}.`
      : answer === "HIRED"
        ? "HIRED. I like how that sounds. Shall we make it official?"
        : `${answer} it is, in ${guesses.length}.`;

  return (
    <GameFrame
      id="word"
      accent="#ff9d6b"
      how={`Guess the five-letter word in ${TRIES} tries. Green means the right place, yellow the wrong place. Each round brings a new word and clue.`}
      controls="Type on your keyboard, or use the one on screen."
      phase={phase}
      score={guesses.length}
      unit={`of ${TRIES} tries`}
      result={phase === "won" ? 1.16 - guesses.length * 0.16 : 0}
      ending={ending}
      onQuit={() => setPhase("ready")}
      onPlay={() => {
        setRound(round + 1);
        setGuesses([]);
        setCurrent("");
        setPhase("playing");
        requestAnimationFrame(() => board.current?.focus({ preventScroll: true }));
      }}
    >
      <div
        ref={board}
        tabIndex={-1}
        onKeyDown={(e) => {
          if (e.ctrlKey || e.metaKey || e.altKey) return;
          const key = e.key.length === 1 ? e.key.toUpperCase() : e.key;
          if (!/^([A-Z]|Enter|Backspace)$/.test(key)) return;
          // Enter on a focused key button should press that button instead.
          if (key === "Enter" && e.target !== e.currentTarget) return;
          e.preventDefault();
          press(key);
        }}
        className="mx-auto grid h-full max-w-5xl content-center items-center gap-5 overflow-y-auto p-3 outline-none sm:gap-12 sm:p-6 landscape:md:grid-cols-[auto_1fr]"
      >
        <div className="mx-auto grid w-[min(20rem,72vw,46dvh)] gap-1.5 sm:w-[min(24rem,62dvh)]">
          {Array.from({ length: TRIES }, (_, row) => {
            const guess = guesses[row] ?? (row === guesses.length ? current : "");
            const marks = guesses[row] ? score(guesses[row], answer) : null;
            return (
              <div
                key={row === guesses.length ? `${row}-${refused}` : row}
                className={cn("grid grid-cols-5 gap-1.5", row === guesses.length && refused > 0 && "animate-[tile-shake_0.1s_3]")}
              >
                {Array.from({ length: 5 }, (_, i) => (
                  <span
                    key={marks ? `${i}-shown` : `${i}${guess[i] ?? ""}`}
                    style={marks ? { animationDelay: `${i * 110}ms` } : undefined}
                    className={cn(
                      "grid aspect-square place-items-center rounded-lg border-2 bg-panel font-game text-4xl leading-none sm:text-5xl",
                      marks ? "animate-[tile-flip_0.4s_backwards]" : guess[i] && "animate-[tile-pop_0.12s]",
                      marks ? paint[marks[i]] : guess[i] ? "border-iris shadow-[0_0_1rem_#b69aff55]" : "border-line",
                    )}
                  >
                    {guess[i]}
                    {marks && <span className="sr-only">, {spoken[marks[i]]}</span>}
                  </span>
                ))}
              </div>
            );
          })}
        </div>
        <div>
          <p className="mb-3 text-center text-lg sm:mb-6 sm:text-2xl">
            <span className="text-soft">Clue:</span> {clue}
          </p>
          <div className="grid gap-1.5">
            {rows.map((row, r) => (
              <div key={row} className="flex justify-center gap-1">
                {r === 2 && (
                  <button type="button" onClick={() => press("Enter")} className="min-h-12 rounded-md bg-raised px-2 text-sm font-semibold hover:bg-line sm:px-3">
                    Enter
                  </button>
                )}
                {[...row].map((letter) => (
                  <button
                    key={letter}
                    type="button"
                    onClick={() => press(letter)}
                    className={cn(
                      "min-h-12 min-w-0 flex-1 rounded-md border-2 font-semibold sm:max-w-11",
                      known.has(letter) ? paint[known.get(letter)!] : "border-raised bg-raised hover:border-line",
                      known.get(letter) === "miss" && "opacity-45",
                    )}
                  >
                    {letter}
                  </button>
                ))}
                {r === 2 && (
                  <button type="button" aria-label="Delete letter" onClick={() => press("Backspace")} className="grid min-h-12 place-items-center rounded-md bg-raised px-2.5 hover:bg-line sm:px-3">
                    <FaBackspace aria-hidden />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </GameFrame>
  );
}
