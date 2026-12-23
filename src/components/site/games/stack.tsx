"use client";

import { useEffect, useRef, useState } from "react";
import { skills } from "@/lib/data";
import { saveScore } from "@/lib/games";
import { GameFrame, type Phase } from "./frame";
import { startLoop } from "./loop";

const colors = ["#ff6bb5", "#b69aff", "#ffd27a", "#5ff0b0"];
// Take one tool from each group in turn, so the tower mixes all four colours.
const tools = Array.from({ length: Math.max(...skills.map((s) => s.items.length)) }, (_, row) =>
  skills.flatMap((s, group) => (s.items[row] ? [{ name: s.items[row], color: colors[group] }] : [])),
).flat();
const ROW = 34;

export function StackGame() {
  const [phase, setPhase] = useState<Phase>("ready");
  const [score, setScore] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drop = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    if (phase !== "playing" || !canvas) return;
    const full = Math.min(canvas.clientWidth * 0.55, 260);
    const middle = canvas.clientWidth / 2;
    // Blocks slide across the middle of wide screens, not the whole width.
    const reach = Math.min(canvas.clientWidth, 720) / 2;
    const tower = [{ x: middle - full / 2, w: full }];
    let scraps: { x: number; y: number; w: number; vy: number; color: string }[] = [];
    let moving = { x: middle - reach, w: full, way: 1 };
    let rise = 0;
    let shake = 0;
    const font = getComputedStyle(canvas).fontFamily;

    drop.current = () => {
      const below = tower[tower.length - 1];
      const index = tower.length - 1;
      const tool = tools[index];
      let left = Math.max(moving.x, below.x);
      let right = Math.min(moving.x + moving.w, below.x + below.w);
      if (right - left <= 0) {
        saveScore("stack", index);
        setPhase("lost");
        return;
      }
      if (Math.abs(moving.x - below.x) < 6) {
        // A clean drop wins back a little width.
        left = Math.max(0, below.x - 5);
        right = left + Math.min(full, below.w + 10);
        shake = 1;
      } else {
        const cutLeft = moving.x < below.x;
        const w = moving.w - (right - left);
        scraps.push({ x: cutLeft ? moving.x : right, y: tower.length, w, vy: 0, color: tool.color });
      }
      tower.push({ x: left, w: right - left });
      setScore(tower.length - 1);
      if (tower.length - 1 === tools.length) {
        saveScore("stack", tools.length);
        setPhase("won");
        return;
      }
      const way = tower.length % 2 ? 1 : -1;
      moving = { x: way > 0 ? middle - reach : middle + reach - (right - left), w: right - left, way };
    };

    return startLoop(canvas, (c, dt, width, height) => {
      const speed = (reach / 280) * (170 + tower.length * 9);
      moving.x += moving.way * speed * dt;
      if (moving.x < middle - reach) moving.way = 1;
      if (moving.x + moving.w > middle + reach) moving.way = -1;
      const lift = Math.max(0, (tower.length + 3) * ROW - height);
      rise += (lift - rise) * Math.min(1, dt * 7);
      shake = Math.max(0, shake - dt * 3);
      const top = (row: number) => height - (row + 1) * ROW + rise;

      c.fillStyle = "#140c22";
      c.fillRect(0, 0, width, height);
      c.font = `22px ${font}`;
      c.textBaseline = "middle";
      const block = (x: number, y: number, w: number, color: string, name?: string) => {
        c.fillStyle = color;
        c.fillRect(x, y, w, ROW - 3);
        c.fillStyle = "rgb(10 6 19 / 0.25)";
        c.fillRect(x, y + ROW - 8, w, 5);
        if (!name) return;
        const textWidth = c.measureText(name).width;
        const fits = textWidth + 12 < w;
        c.fillStyle = fits ? "#0a0613" : "#b9adcd";
        // Narrow blocks carry their name beside them.
        const beside = x + w + 8 + textWidth < width ? x + w + 8 : x - textWidth - 8;
        c.fillText(name, fits ? x + (w - textWidth) / 2 : beside, y + ROW / 2 - 3);
      };
      tower.forEach((b, i) => {
        const y = top(i);
        if (y > height) return;
        if (i) block(b.x, y, b.w, tools[i - 1].color, tools[i - 1].name);
        else block(b.x, y, b.w, "#3b2a58");
      });
      if (shake) {
        const b = tower[tower.length - 1];
        c.strokeStyle = `rgb(255 255 255 / ${shake})`;
        c.lineWidth = 3;
        c.strokeRect(b.x - 4, top(tower.length - 1) - 4, b.w + 8, ROW + 5);
      }
      for (const s of scraps) {
        s.vy += 900 * dt;
        s.y -= (s.vy * dt) / ROW;
        c.globalAlpha = 0.6;
        block(s.x, top(s.y), s.w, s.color);
        c.globalAlpha = 1;
      }
      scraps = scraps.filter((s) => top(s.y) < height + 40);
      const tool = tools[tower.length - 1];
      if (tool) block(moving.x, top(tower.length), moving.w, tool.color, tool.name);
    });
  }, [phase]);

  return (
    <GameFrame
      id="stack"
      accent="var(--color-lamp)"
      how="Drop each tool on the one below. Press Space, click or tap. Overhangs fall off, and a perfect drop wins width back."
      phase={phase}
      score={score}
      unit={`of ${tools.length} tools`}
      ending={
        phase === "won" ? "The whole stack, top to bottom." : `The tower stopped at ${score}. There's more stack where that came from.`
      }
      onPlay={() => {
        setScore(0);
        setPhase("playing");
        canvasRef.current?.focus({ preventScroll: true });
      }}
    >
      <canvas
        ref={canvasRef}
        tabIndex={phase === "playing" ? 0 : -1}
        role="application"
        aria-label="Tower. Press Space to drop the moving block."
        onPointerDown={() => phase === "playing" && drop.current()}
        onKeyDown={(e) => {
          if (phase !== "playing" || (e.key !== " " && e.key !== "Enter")) return;
          e.preventDefault();
          if (!e.repeat) drop.current();
        }}
        className="block h-96 w-full cursor-pointer touch-manipulation rounded-xl bg-panel font-game select-none"
      />
    </GameFrame>
  );
}
