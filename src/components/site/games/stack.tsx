"use client";

import { useEffect, useRef, useState } from "react";
import { skills } from "@/lib/data";
import { saveScore } from "@/lib/games";
import { effects } from "@/lib/music";
import { GameFrame, type Phase } from "./frame";
import { createFx, mix } from "./fx";
import { startLoop } from "./loop";

const colors = ["#ff6bb5", "#b69aff", "#ffd27a", "#5ff0b0"];
// Take one tool from each group in turn, so the tower mixes all four colours.
const tools = Array.from({ length: Math.max(...skills.map((s) => s.items.length)) }, (_, row) =>
  skills.flatMap((s, group) => (s.items[row] ? [{ name: s.items[row], color: colors[group] }] : [])),
).flat();
const DEPTH = 16;

interface Scrap {
  x: number; y: number; w: number; vx: number; vy: number; turn: number; spin: number; color: string;
}

export function StackGame() {
  const [phase, setPhase] = useState<Phase>("ready");
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drop = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    if (phase !== "playing" || !canvas) return;
    const full = Math.min(canvas.clientWidth * 0.52, 280);
    const middle = canvas.clientWidth / 2;
    // Blocks slide across the middle of wide screens, not the whole width.
    const reach = Math.min(canvas.clientWidth, 720) / 2;
    const row = Math.max(32, Math.min(46, Math.round(canvas.clientHeight / 14)));
    const tower = [{ x: middle - full / 2, w: full }];
    const fx = createFx(700);
    const stars = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), size: 1 + Math.random() * 2 }));
    const city = Array.from({ length: 40 }, () => 40 + Math.random() * 130);
    let scraps: Scrap[] = [];
    let moving = { x: middle - reach, w: full, way: 1 };
    let rise = 0;
    let flash = 0;
    let perfects = 0;
    let clock = 0;
    let screenHeight = canvas.clientHeight;
    const font = getComputedStyle(canvas).fontFamily;
    const top = (level: number) => screenHeight - 40 - (level + 1) * row + rise;

    drop.current = () => {
      const below = tower[tower.length - 1];
      const index = tower.length - 1;
      const tool = tools[index];
      const y = top(tower.length) + row / 2;
      let left = Math.max(moving.x, below.x);
      let right = Math.min(moving.x + moving.w, below.x + below.w);
      if (right - left <= 0) {
        saveScore("stack", index);
        setPhase("lost");
        return;
      }
      if (Math.abs(moving.x - below.x) < 7) {
        // A clean drop wins back a little width.
        const w = Math.min(full, below.w + 12);
        left = below.x - (w - below.w) / 2;
        right = left + w;
        flash = 1;
        perfects++;
        fx.burst(left, y, "#ffffff", 12, 200);
        fx.burst(right, y, tool.color, 12, 200);
        fx.say((left + right) / 2, y - row, perfects > 1 ? `Perfect x${perfects}` : "Perfect", "#ffd27a");
        effects.cue("good", perfects);
      } else {
        perfects = 0;
        const cutLeft = moving.x < below.x;
        const w = moving.w - (right - left);
        const x = cutLeft ? moving.x : right;
        scraps.push({ x, y: y - row / 2, w, vx: cutLeft ? -90 : 90, vy: -60, turn: 0, spin: cutLeft ? -2.5 : 2.5, color: tool.color });
        fx.burst(cutLeft ? left : right, y, tool.color, 8, 130);
        fx.shake(5);
        effects.cue("hop");
      }
      setStreak(perfects);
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
      screenHeight = height;
      clock += dt;
      const speed = (reach / 280) * (170 + tower.length * 9);
      moving.x += moving.way * speed * dt;
      if (moving.x < middle - reach) moving.way = 1;
      if (moving.x + moving.w > middle + reach) moving.way = -1;
      const lift = Math.max(0, (tower.length + 5) * row + 40 - height);
      rise += (lift - rise) * Math.min(1, dt * 6);
      flash = Math.max(0, flash - dt * 2.5);

      // The sky goes from dusk to open space as the tower climbs.
      const climb = (tower.length - 1) / tools.length;
      const sky = c.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, mix("#24104a", "#04020c", climb));
      sky.addColorStop(1, mix("#8a2f78", "#1a1048", climb));
      c.fillStyle = sky;
      c.fillRect(0, 0, width, height);
      for (const s of stars) {
        c.globalAlpha = (0.25 + climb * 0.75) * (0.6 + 0.4 * Math.sin(clock * 2 + s.x * 40));
        c.fillStyle = "#ffffff";
        c.fillRect(s.x * width, (s.y * height + rise * 0.15) % height, s.size, s.size);
      }
      c.globalAlpha = 1;
      const moonY = height * 0.2 - 260 + rise * 0.45;
      c.fillStyle = "#ffe9b8";
      c.beginPath();
      c.arc(width * 0.82, moonY, 46, 0, 7);
      c.fill();
      c.fillStyle = "#e8cc92";
      for (const [x, y, r] of [[-14, -8, 9], [12, 12, 12], [16, -16, 6]]) {
        c.beginPath();
        c.arc(width * 0.82 + x, moonY + y, r, 0, 7);
        c.fill();
      }
      [0.35, 0.7].forEach((rate, layer) => {
        city.forEach((h, i) => {
          const w = width / 20;
          const x = ((i + layer * 0.5) % 20) * w;
          const y = height - h * (layer ? 0.7 : 1.3) + rise * rate;
          if (y > height) return;
          c.fillStyle = layer ? "#160a2e" : "#2c1450";
          c.fillRect(x, y, w - 3, height);
          c.fillStyle = "#ffd27a66";
          for (let k = 0; k < 4; k++) if ((i * 7 + k * 5 + layer) % 3) c.fillRect(x + 6 + (k % 2) * (w / 2 - 4), y + 10 + k * 15, 4, 6);
        });
      });

      c.save();
      fx.move(c, dt);
      c.textBaseline = "middle";
      c.font = `${Math.round(row * 0.62)}px ${font}`;
      /** A box seen a little from above and from the left. */
      const block = (x: number, y: number, w: number, color: string, name?: string, glow = 0) => {
        const h = row;
        c.fillStyle = mix(color, "#ffffff", 0.35);
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + DEPTH, y - DEPTH * 0.55);
        c.lineTo(x + w + DEPTH, y - DEPTH * 0.55);
        c.lineTo(x + w, y);
        c.fill();
        c.fillStyle = mix(color, "#0a0613", 0.5);
        c.beginPath();
        c.moveTo(x + w, y);
        c.lineTo(x + w + DEPTH, y - DEPTH * 0.55);
        c.lineTo(x + w + DEPTH, y + h - DEPTH * 0.55);
        c.lineTo(x + w, y + h);
        c.fill();
        const face = c.createLinearGradient(0, y, 0, y + h);
        face.addColorStop(0, mix(color, "#ffffff", glow * 0.8));
        face.addColorStop(1, mix(color, "#0a0613", 0.22 * (1 - glow)));
        c.fillStyle = face;
        c.fillRect(x, y, w, h);
        if (!name) return;
        const textWidth = c.measureText(name).width;
        const fits = textWidth + 12 < w;
        c.fillStyle = fits ? "#0a0613" : "#f5f0fb";
        // Narrow blocks carry their name beside them.
        const beside = x + w + DEPTH + 8 + textWidth < width ? x + w + DEPTH + 8 : x - textWidth - 8;
        c.fillText(name, fits ? x + (w - textWidth) / 2 : beside, y + h / 2);
      };
      tower.forEach((b, i) => {
        const y = top(i);
        if (y > height + row) return;
        const tool = tools[i - 1];
        block(b.x, y, b.w, tool?.color ?? "#59427f", tool?.name, i === tower.length - 1 ? flash : 0);
      });

      // A faint guide shows where the block would land.
      const tool = tools[tower.length - 1];
      if (tool) {
        const y = top(tower.length + 0.6);
        c.fillStyle = `${tool.color}22`;
        c.fillRect(moving.x, y + row, moving.w, row * 0.6);
        c.strokeStyle = "#f5f0fb55";
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(moving.x + moving.w / 2, 0);
        c.lineTo(moving.x + 8, y);
        c.moveTo(moving.x + moving.w / 2, 0);
        c.lineTo(moving.x + moving.w - 8, y);
        c.stroke();
        block(moving.x, y, moving.w, tool.color, tool.name);
      }
      for (const s of scraps) {
        s.vy += 900 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.turn += s.spin * dt;
        c.save();
        c.translate(s.x + s.w / 2, s.y + row / 2);
        c.rotate(s.turn);
        block(-s.w / 2, -row / 2, s.w, s.color);
        c.restore();
      }
      scraps = scraps.filter((s) => s.y < height + 80);
      fx.draw(c, dt, font, 34);
      c.restore();
    });
  }, [phase]);

  return (
    <GameFrame
      id="stack"
      accent="var(--color-lamp)"
      how="Drop each tool on the one below and climb from the city into space. Overhangs fall off. A perfect drop wins width back."
      controls="Press Space, click or tap to drop."
      phase={phase}
      score={score}
      unit={`of ${tools.length} tools`}
      result={score / tools.length}
      hud={streak > 1 && <span className="font-game text-2xl leading-none text-lamp">Perfect x{streak}</span>}
      ending={phase === "won" ? "The whole stack, top to bottom." : `The tower stopped at ${score}. There's more stack where that came from.`}
      onQuit={() => setPhase("ready")}
      onPlay={() => {
        setScore(0);
        setStreak(0);
        setPhase("playing");
        requestAnimationFrame(() => canvasRef.current?.focus({ preventScroll: true }));
      }}
    >
      <canvas
        ref={canvasRef}
        tabIndex={0}
        role="application"
        aria-label="Tower. Press Space to drop the moving block."
        onPointerDown={() => phase === "playing" && drop.current()}
        onKeyDown={(e) => {
          if (phase !== "playing" || (e.key !== " " && e.key !== "Enter")) return;
          e.preventDefault();
          if (!e.repeat) drop.current();
        }}
        className="block h-full w-full cursor-pointer touch-manipulation font-game outline-none select-none"
      />
    </GameFrame>
  );
}
