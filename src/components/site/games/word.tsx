"use client";

import { useRef, useState } from "react";
import { FaBackspace } from "react-icons/fa";
import { saveScore } from "@/lib/games";
import { cn } from "@/lib/utils";
import { GameFrame, type Phase } from "./frame";

const words = [
  { answer: "HIRED", clue: "What I'd like to be." },
  { answer: "STACK", clue: "I work on the full one." },
  { answer: "QUERY", clue: "What you send a database." },
  { answer: "VOICE", clue: "What Ira listens for." },
  { answer: "DEBUG", clue: "Half of every project." },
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
    if (key !== "Enter") return setCurrent(current.length < 5 ? current + key : current);
    if (current.length < 5) return;
    const next = [...guesses, current];
    setGuesses(next);
    setCurrent("");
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
      how={`Guess the five-letter word in ${TRIES} tries. Green is the right place, yellow is the wrong place.`}
      phase={phase}
      score={guesses.length}
      unit={`of ${TRIES} tries`}
      ending={ending}
      onPlay={() => {
        setRound(round + 1);
        setGuesses([]);
        setCurrent("");
        setPhase("playing");
        board.current?.focus({ preventScroll: true });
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
        className="grid items-center gap-8 rounded-xl bg-panel p-4 outline-none sm:p-6 md:grid-cols-[auto_1fr]"
      >
        <div className="mx-auto grid w-full max-w-72 gap-1.5">
          {Array.from({ length: TRIES }, (_, row) => {
            const guess = guesses[row] ?? (row === guesses.length ? current : "");
            const marks = guesses[row] ? score(guesses[row], answer) : null;
            return (
              <div key={row} className="grid grid-cols-5 gap-1.5 md:w-72">
                {Array.from({ length: 5 }, (_, i) => (
                  <span
                    key={i}
                    className={cn(
                      "grid aspect-square place-items-center rounded-md border-2 font-game text-4xl leading-none transition-colors duration-300",
                      marks ? paint[marks[i]] : guess[i] ? "border-iris" : "border-line",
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
          <p className="mb-5 text-center text-lg">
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
