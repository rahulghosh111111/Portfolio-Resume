"use client";

import { useEffect, useState } from "react";
import { FaCheck, FaLock, FaPause, FaTimes } from "react-icons/fa";
import { saveScore, shuffle } from "@/lib/games";
import { effects } from "@/lib/music";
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
  { text: "Turn the volume down", owner: true, answer: "run" },
  { text: "Shut down the PC", owner: true, answer: "ask" },
  { text: "Read my messages aloud", owner: false, answer: "refuse" },
  { text: "Open the browser", owner: false, answer: "refuse" },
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
  const [streak, setStreak] = useState(0);
  const [log, setLog] = useState<{ text: string; right: boolean }[]>([]);
  const [picked, setPicked] = useState<Answer | "late" | null>(null);
  const command = deck[round];
  const seconds = Math.max(2.6, 5.5 - round * 0.3);
  const late = left <= 0;
  // How sure Ira is that this is the owner. Steady for each command.
  const match = command.owner ? 91 + ((command.text.length * 7) % 9) : 6 + ((command.text.length * 11) % 38);
  const settled = picked ?? (late ? "late" : null);

  useEffect(() => {
    if (phase !== "playing" || settled) return;
    const timer = setInterval(() => setLeft((v) => v - 0.1 / seconds), 100);
    return () => clearInterval(timer);
  }, [phase, settled, seconds]);

  useEffect(() => {
    if (phase !== "playing" || !settled) return;
    const right = settled === command.answer;
    effects.cue(right ? "good" : "bad", streak);
    const timer = setTimeout(() => {
      setLog((l) => [{ text: command.text, right }, ...l].slice(0, 6));
      if (!right) setStreak(0);
      if (round + 1 === ROUNDS) {
        saveScore("guard", score);
        setPhase(score >= 7 ? "won" : "lost");
        return;
      }
      setRound(round + 1);
      setLeft(1);
      setPicked(null);
    }, right ? 550 : 1300);
    return () => clearTimeout(timer);
  }, [phase, settled, round, score, command, streak]);

  const play = () => {
    setDeck(shuffle(commands).slice(0, ROUNDS));
    setRound(0);
    setScore(0);
    setLeft(1);
    setPicked(null);
    setStreak(0);
    setLog([]);
    setPhase("playing");
  };

  const choose = (answer: Answer) => {
    if (phase !== "playing" || settled) return;
    setPicked(answer);
    if (answer !== command.answer) return;
    setScore(score + 1);
    setStreak(streak + 1);
  };

  useEffect(() => {
    if (phase !== "playing") return;
    const onKey = (e: KeyboardEvent) => {
      const answer = answers[Number(e.key) - 1];
      if (answer && !e.repeat) choose(answer.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const wrong = settled && settled !== command.answer;
  const tint = wrong ? "#ff3d5c" : settled ? "#5ff0b0" : command.owner ? "#b69aff" : "#ffd27a";

  return (
    <GameFrame
      id="guard"
      accent="var(--color-hot)"
      how="You are Ira, guarding this PC. Run safe orders from the owner, ask before risky ones, and refuse every stranger. Each order gives you less time."
      controls="Click or tap an answer, or press 1, 2 or 3."
      phase={phase}
      score={score}
      unit={`of ${ROUNDS} right`}
      result={score / ROUNDS}
      hud={streak > 1 && <span className="font-game text-2xl leading-none text-hot">Streak x{streak}</span>}
      ending={score >= 7 ? "This PC is in safe hands." : "A few slipped past you."}
      onPlay={play}
      onQuit={() => setPhase("ready")}
    >
      <div
        style={{ "--tint": tint } as React.CSSProperties}
        className="grid h-full overflow-y-auto bg-[radial-gradient(circle_at_50%_38%,color-mix(in_oklab,var(--tint)_28%,transparent),transparent_60%)] transition-colors lg:grid-cols-[1fr_18rem]"
      >
        <div className="mx-auto grid w-full max-w-3xl content-center justify-items-center gap-6 p-4 sm:gap-8 sm:p-8">
          <div className={cn("relative grid size-52 place-items-center sm:size-64", wrong && "animate-[tile-shake_0.12s_4]")}>
            <svg viewBox="0 0 100 100" aria-hidden className="absolute inset-0 -rotate-90">
              <circle cx="50" cy="50" r="46" fill="none" stroke="var(--color-line)" strokeWidth="3" />
              <circle
                cx="50" cy="50" r="46" fill="none" stroke="var(--tint)" strokeWidth="4" strokeLinecap="round"
                pathLength="1" strokeDasharray="1" strokeDashoffset={1 - Math.max(0, left)}
                className="transition-[stroke-dashoffset] duration-100 ease-linear"
              />
              <circle cx="50" cy="50" r="40" fill="none" stroke="var(--tint)" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="1 5" />
            </svg>
            <div className="grid justify-items-center gap-2">
              <div aria-hidden className="flex h-20 items-center gap-1 text-(--tint)">
                {(command.owner ? owner : stranger).map((h, i) => (
                  <span
                    key={i}
                    className="w-1 rounded-full bg-current shadow-[0_0_10px_currentColor] motion-safe:animate-[voice_0.5s_ease-in-out_infinite] sm:w-1.5"
                    style={{ height: `${h * 10}%`, animationDelay: `${i * -90}ms` }}
                  />
                ))}
              </div>
              <p className="font-game text-3xl leading-none text-(--tint)">{match}% match</p>
            </div>
          </div>
          <div className="text-center">
            <p className="font-semibold text-(--tint)">{command.owner ? "Owner's voice" : "Unknown voice"}</p>
            <p aria-live="assertive" className="mt-2 min-h-[2.2em] font-display text-3xl leading-tight font-bold tracking-tight text-balance sm:min-h-0 sm:text-5xl">
              “{command.text}”
            </p>
          </div>
          <div className="grid w-full grid-cols-3 gap-2 sm:gap-4">
            {answers.map(({ id, label, Icon }, i) => (
              <button
                key={id}
                type="button"
                onClick={() => choose(id)}
                className={cn(
                  "relative grid min-h-24 place-content-center justify-items-center gap-2 rounded-2xl border-2 border-line bg-raised px-1 font-semibold transition-[border-color,background-color,transform] hover:-translate-y-1 hover:border-iris sm:text-lg",
                  settled && id === command.answer && "border-[#5ff0b0] bg-[#12382c]",
                  settled === id && id !== command.answer && "border-[#ff6b81] bg-[#4a1428]",
                )}
              >
                <kbd aria-hidden className="absolute top-2 left-3 font-game text-xl leading-none font-normal text-soft max-sm:hidden">{i + 1}</kbd>
                <Icon aria-hidden className="text-xl" />
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="hidden border-l border-line bg-panel/70 p-6 lg:block">
          <p className="text-lg font-bold">Ira&apos;s log</p>
          <ol className="mt-4 grid gap-3">
            {log.map((entry, i) => (
              <li key={log.length - i + entry.text} className="flex gap-3 leading-snug text-soft">
                <span className={entry.right ? "text-[#5ff0b0]" : "text-[#ff6b81]"}>
                  {entry.right ? <FaCheck aria-label="Right" className="mt-1" /> : <FaTimes aria-label="Wrong" className="mt-1" />}
                </span>
                {entry.text}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </GameFrame>
  );
}
