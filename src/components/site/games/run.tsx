"use client";

import { useEffect, useRef, useState } from "react";
import { saveScore } from "@/lib/games";
import { lookStore } from "@/lib/town";
import { box, drawCat, drawPerson } from "../town/art";
import { GameFrame, type Phase } from "./frame";
import { startLoop } from "./loop";

const signs = [
  { at: 330, year: "2022", text: "Started at KIIT" },
  { at: 1000, year: "Feb 2023", text: "Joined Coding Ninjas" },
  { at: 1700, year: "Sep 2023", text: "Promoted" },
  { at: 2400, year: "2025", text: "Building K-Prep" },
];
const FINISH = 3150;
const HERO = 34;
const LIVES = 3;

export function RunGame() {
  const [phase, setPhase] = useState<Phase>("ready");
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(LIVES);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const jump = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    if (phase !== "playing" || !canvas) return;
    const look = lookStore.get();
    const font = getComputedStyle(canvas).fontFamily;
    let distance = 0;
    let lift = 0;
    let velocity = 0;
    let wish = 0;
    let safe = 0;
    let clock = 0;
    let hearts = LIVES;
    let cleared = 0;
    const bugs: { at: number; done: boolean }[] = [];
    for (let at = 260; at < FINISH - 120; at += 92 + Math.random() * 75) bugs.push({ at, done: false });

    jump.current = () => {
      wish = 0.12;
    };

    // The world is drawn in art pixels, each three screen pixels wide.
    return startLoop(canvas, (c, dt, screenWidth, screenHeight) => {
      const zoom = screenWidth < 600 ? 2 : 3;
      const width = screenWidth / zoom;
      const height = screenHeight / zoom;
      const floor = height - 22;
      clock += dt;
      distance += dt * (78 + distance * 0.014);
      wish = Math.max(0, wish - dt);
      safe = Math.max(0, safe - dt);
      if (wish && lift === 0) {
        velocity = 178;
        wish = 0;
      }
      if (lift > 0 || velocity > 0) {
        lift = Math.max(0, lift + velocity * dt);
        velocity = lift ? velocity - 540 * dt : 0;
      }

      for (const bug of bugs) {
        const gap = bug.at - distance;
        if (!bug.done && gap < -12) {
          bug.done = true;
          cleared++;
          setScore(cleared);
        }
        if (bug.done || safe || Math.abs(gap) > 9 || lift > 8) continue;
        bug.done = true;
        safe = 1.2;
        hearts--;
        setLives(hearts);
        if (!hearts) {
          saveScore("run", cleared);
          setPhase("lost");
        }
      }
      if (distance > FINISH && hearts) {
        saveScore("run", cleared);
        setPhase("won");
      }

      c.save();
      c.scale(zoom, zoom);
      box(c, "#8fd3f7", 0, 0, width, height);
      box(c, "#c4eafc", 0, floor - 34, width, 34);
      box(c, "#fff3d0", width - 44, 12, 16, 16);
      const scroll = (every: number, rate: number, paint: (x: number, i: number) => void) => {
        const offset = distance * rate;
        for (let i = Math.floor(offset / every) - 1; i * every - offset < width + every; i++) paint(Math.round(i * every - offset), i);
      };
      scroll(110, 0.12, (x, i) => {
        const y = 16 + (Math.abs(i * 7) % 3) * 9;
        box(c, "#ffffff", x, y, 26, 6);
        box(c, "#ffffff", x + 6, y - 4, 13, 5);
      });
      scroll(46, 0.35, (x, i) => {
        const h = 22 + (Math.abs(i * 13) % 4) * 9;
        box(c, "#7ba8d6", x, floor - h, 34, h);
        for (let wy = 5; wy < h - 6; wy += 8) for (let wx = 5; wx < 30; wx += 9) box(c, "#a8cbee", x + wx, floor - h + wy, 4, 4);
      });
      box(c, "#7cc26a", 0, floor, width, 5);
      box(c, "#5ba453", 0, floor + 5, width, 2);
      box(c, "#b98a58", 0, floor + 7, width, height);
      scroll(23, 1, (x) => box(c, "#9a7045", x, floor + 12, 6, 2));

      const sign = (at: number, year: string, text: string) => {
        const x = Math.round(HERO + at - distance);
        c.font = `9px ${font}`;
        const w = Math.ceil(Math.max(c.measureText(year).width, c.measureText(text).width)) + 10;
        if (x < -w - 10 || x > width + w) return;
        box(c, "#4a3049", x - 1, floor - 46, 3, 46);
        box(c, "#120a26", x - w / 2 - 1, floor - 69, w + 2, 26);
        box(c, "#f5f0fb", x - w / 2, floor - 68, w, 24);
        c.textAlign = "center";
        c.fillStyle = "#c23b8a";
        c.fillText(year, x, floor - 58);
        c.fillStyle = "#120a26";
        c.fillText(text, x, floor - 48);
      };
      for (const s of signs) sign(s.at, s.year, s.text);
      sign(FINISH, "Next stop", "Your team?");

      for (const bug of bugs) {
        const x = Math.round(HERO + bug.at - distance);
        if (x < -20 || x > width + 20) continue;
        const wiggle = Math.floor(clock * 8 + bug.at) % 2;
        for (const leg of [-5, -1, 3]) box(c, "#120a26", x + leg + wiggle, floor - 2, 1, 2);
        box(c, "#120a26", x - 7, floor - 9, 14, 8);
        box(c, "#e23a4e", x - 6, floor - 8, 12, 6);
        box(c, "#120a26", x, floor - 8, 1, 6);
        box(c, "#120a26", x - 4, floor - 6, 2, 2);
        box(c, "#120a26", x + 3, floor - 6, 2, 2);
        box(c, "#120a26", x - 9, floor - 7, 3, 4);
      }
      drawCat(c, HERO - 22, floor + 1, false, true, clock);
      if (!safe || Math.floor(clock * 12) % 2) {
        const stride = lift ? 1 : 1 + (Math.floor(clock * 9) % 2);
        drawPerson(c, HERO, floor + 1 - lift, "right", stride, look);
      }
      const done = Math.min(1, distance / FINISH);
      box(c, "#120a26", 6, height - 7, width - 12, 4);
      box(c, "#ffd27a", 7, height - 6, (width - 14) * done, 2);
      c.restore();
    });
  }, [phase]);

  return (
    <GameFrame
      id="run"
      accent="#8fd3f7"
      how="Run from 2022 to today and jump over the bugs. Press Space, click or tap to jump. You can take two hits."
      phase={phase}
      score={score}
      unit="bugs cleared"
      ending={phase === "won" ? `Made it, with ${score} bugs cleared. The next stop could be your team.` : `The bugs won this time. You cleared ${score}.`}
      onPlay={() => {
        setScore(0);
        setLives(LIVES);
        setPhase("playing");
        canvasRef.current?.focus({ preventScroll: true });
      }}
    >
      <canvas
        ref={canvasRef}
        tabIndex={phase === "playing" ? 0 : -1}
        role="application"
        aria-label="Side-scrolling run. Press Space to jump."
        onPointerDown={() => jump.current()}
        onKeyDown={(e) => {
          if (phase !== "playing" || ![" ", "ArrowUp", "w"].includes(e.key)) return;
          e.preventDefault();
          if (!e.repeat) jump.current();
        }}
        className="block h-72 w-full cursor-pointer touch-manipulation rounded-xl bg-panel font-game select-none sm:h-80"
      />
      {phase === "playing" && (
        <p className="pointer-events-none absolute top-3 left-3 rounded-lg bg-deep/85 px-3 py-1 text-hot">
          <span aria-hidden>{"♥".repeat(lives)}</span>
          <span className="sr-only">{lives} lives left</span>
        </p>
      )}
    </GameFrame>
  );
}
