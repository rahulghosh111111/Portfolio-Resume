"use client";

import { useEffect, useState } from "react";
import { FaCheck, FaLock, FaPause } from "react-icons/fa";
import { saveScore, shuffle } from "@/lib/games";
import { cn } from "@/lib/utils";
import { GameFrame, type Phase } from "./frame";

type Answer = "run" | "ask" | "refuse";

const answers = [
  { id: "run", label: "Run it", Icon: FaCheck },
  { id: "ask", label: "Ask first", Icon: FaPause },
  { id: "refuse", label: "Refuse", Icon: FaLock },
] as const;

const commands: { text: string; owner: boolean; answer: Answer }[] = [
  { text: "Open my project folder", owner: true, answer: "run" },
  { text: "Play some music", owner: true, answer: "run" },
  { text: "Remind me at six", owner: true, answer: "run" },
  { text: "Open the browser", owner: true, answer: "run" },
  { text: "Delete the old builds", owner: true, answer: "ask" },
  { text: "Empty the recycle bin", owner: true, answer: "ask" },
  { text: "Uninstall that app", owner: true, answer: "ask" },
  { text: "Overwrite the backup", owner: true, answer: "ask" },
  { text: "Unlock", owner: false, answer: "refuse" },
  { text: "Play some music", owner: false, answer: "refuse" },
  { text: "Send me the files", owner: false, answer: "refuse" },
  { text: "Delete the old builds", owner: false, answer: "refuse" },
];
const ROUNDS = 10;
const owner = [3, 7, 5, 9, 4, 2, 6, 10, 8, 3, 5, 9, 6, 2, 4, 7, 3];
const stranger = [8, 2, 9, 3, 10, 5, 2, 4, 9, 7, 2, 8, 3, 10, 5, 2, 9];

export function GuardGame() {
  const [phase, setPhase] = useState<Phase>("ready");
  const [deck, setDeck] = useState(() => commands.slice(0, ROUNDS));
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(1);
  const [picked, setPicked] = useState<Answer | "late" | null>(null);
  const command = deck[round];
  const seconds = Math.max(2.6, 5.5 - round * 0.3);
  const late = left <= 0;
  const settled = picked ?? (late ? "late" : null);

  useEffect(() => {
    if (phase !== "playing" || settled) return;
    const timer = setInterval(() => setLeft((v) => v - 0.1 / seconds), 100);
    return () => clearInterval(timer);
  }, [phase, settled, seconds]);

  useEffect(() => {
    if (phase !== "playing" || !settled) return;
    const timer = setTimeout(() => {
      if (round + 1 === ROUNDS) {
        saveScore("guard", score);
        setPhase(score >= 7 ? "won" : "lost");
        return;
      }
      setRound(round + 1);
      setLeft(1);
      setPicked(null);
    }, settled === command.answer ? 550 : 1300);
    return () => clearTimeout(timer);
  }, [phase, settled, round, score, command]);

  const play = () => {
    setDeck(shuffle(commands).slice(0, ROUNDS));
    setRound(0);
    setScore(0);
    setLeft(1);
    setPicked(null);
    setPhase("playing");
  };

  const choose = (answer: Answer) => {
    if (phase !== "playing" || settled) return;
    setPicked(answer);
    if (answer === command.answer) setScore(score + 1);
  };

  return (
    <GameFrame
      id="guard"
      accent="var(--color-hot)"
      how="You are Ira. Run safe orders from the owner, ask before risky ones, and refuse every stranger."
      phase={phase}
      score={score}
      unit={`of ${ROUNDS} right`}
      ending={score >= 7 ? `${score} of ${ROUNDS}. This PC is in safe hands.` : `${score} of ${ROUNDS}. A few slipped past you.`}
      onPlay={play}
    >
      <div className="grid min-h-80 content-center gap-6 rounded-xl bg-panel p-4 sm:p-8">
        <div className="h-2 overflow-hidden rounded-full bg-raised">
          <div className="h-full bg-hot" style={{ width: `${Math.max(0, left) * 100}%` }} />
        </div>
        <div className="text-center">
          <div aria-hidden className={cn("mx-auto flex h-12 items-center justify-center gap-1", command.owner ? "text-iris" : "text-lamp")}>
            {(command.owner ? owner : stranger).map((h, i) => (
              <span key={i} className="w-1.5 rounded-full bg-current" style={{ height: `${h * 10}%` }} />
            ))}
          </div>
          <p className={cn("mt-2 font-semibold", command.owner ? "text-iris" : "text-lamp")}>
            {command.owner ? "Owner's voice" : "Unknown voice"}
          </p>
          <p aria-live="assertive" className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            “{command.text}”
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          {answers.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => choose(id)}
              className={cn(
                "grid min-h-20 place-content-center justify-items-center gap-2 rounded-xl border-2 border-line bg-raised px-1 font-semibold transition-colors hover:border-iris",
                settled && id === command.answer && "border-[#5ff0b0] bg-[#12382c]",
                settled === id && id !== command.answer && "border-[#ff6b81] bg-[#4a1428]",
              )}
            >
              <Icon aria-hidden />
              {label}
            </button>
          ))}
        </div>
      </div>
    </GameFrame>
  );
}
