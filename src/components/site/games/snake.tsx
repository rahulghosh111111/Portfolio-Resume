"use client";

import { useEffect, useRef, useState } from "react";
import { FaChevronDown, FaChevronLeft, FaChevronRight, FaChevronUp } from "react-icons/fa";
import { saveScore } from "@/lib/games";
import { effects } from "@/lib/music";
import { GameFrame, type Phase } from "./frame";
import { createFx } from "./fx";
import { startLoop } from "./loop";

interface Cell {
  x: number;
  y: number;
}
const up = { x: 0, y: -1 };
const down = { x: 0, y: 1 };
const left = { x: -1, y: 0 };
const right = { x: 1, y: 0 };
const keys: Record<string, Cell> = {
  ArrowUp: up, ArrowDown: down, ArrowLeft: left, ArrowRight: right, w: up, s: down, a: left, d: right,
};
const GOAL = 30;
const LEVEL = 10;
const greens = ["#2a9468", "#3fcf93", "#5ff0b0"];
const GOLD = "#ffd27a";

export function SnakeGame() {
  const [phase, setPhase] = useState<Phase>("ready");
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const turn = useRef<(way: Cell) => void>(() => {});
  const swipe = useRef<Cell | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (phase !== "playing" || !canvas) return;
    const wide = canvas.clientWidth > canvas.clientHeight;
    const cols = wide ? 28 : 14;
    const rows = Math.max(10, Math.min(20, Math.floor(canvas.clientHeight / (canvas.clientWidth / cols))));
    const font = getComputedStyle(canvas).fontFamily;
    const fx = createFx(0);
    let snake: Cell[] = [3, 2, 1].map((x) => ({ x, y: 5 }));
    let before = snake;
    let way = right;
    const queue: Cell[] = [];
    let wait = 0;
    let clock = 0;
    let eaten = 0;
    let stage = 1;
    let combo = 0;
    let sinceMeal = 9;
    let commits: (Cell & { shade: number })[] = [];
    let gold: (Cell & { left: number }) | null = null;
    const conflicts: Cell[] = [];
    let origin = { x: 0, y: 0, size: 1 };

    const same = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;
    const freeSpot = (clear = 0) => {
      for (;;) {
        const spot = { x: Math.floor(Math.random() * cols), y: Math.floor(Math.random() * rows) };
        const near = Math.abs(spot.x - snake[0].x) + Math.abs(spot.y - snake[0].y) < clear;
        if (!near && ![...snake, ...commits, ...conflicts, ...(gold ? [gold] : [])].some((c) => same(c, spot))) return spot;
      }
    };
    const refill = () => {
      while (commits.length < 4) commits.push({ ...freeSpot(), shade: Math.floor(Math.random() * 3) });
    };
    refill();

    turn.current = (next) => {
      const facing = queue.at(-1) ?? way;
      if (queue.length < 3 && next.x !== -facing.x && next !== facing) queue.push(next);
    };

    const middleOf = (c: Cell) => ({ x: origin.x + (c.x + 0.5) * origin.size, y: origin.y + (c.y + 0.5) * origin.size });

    const move = () => {
      way = queue.shift() ?? way;
      const head = { x: (snake[0].x + way.x + cols) % cols, y: (snake[0].y + way.y + rows) % rows };
      const meal = commits.find((c) => same(c, head));
      const bonus = gold && same(gold, head);
      const body = meal || bonus ? snake : snake.slice(0, -1);
      if ([...body, ...conflicts].some((c) => same(c, head))) {
        saveScore("snake", eaten);
        setPhase("lost");
        return;
      }
      before = snake;
      snake = [head, ...body];
      if (!meal && !bonus) return;

      // Eating quickly builds a combo, which only raises the sound and the sparks.
      combo = sinceMeal < 2.5 ? combo + 1 : 1;
      sinceMeal = 0;
      const at = middleOf(head);
      const worth = bonus ? 3 : 1;
      fx.burst(at.x, at.y, bonus ? GOLD : greens[2], bonus ? 34 : 12 + combo * 2, 220);
      fx.say(at.x, at.y - 16, bonus ? "+3 merged" : combo > 2 ? `Combo x${combo}` : "+1", bonus ? GOLD : greens[2]);
      effects.cue("good", bonus ? 8 : combo);
      if (bonus) gold = null;
      commits = commits.filter((c) => c !== meal);
      const old = eaten;
      eaten = Math.min(GOAL, eaten + worth);
      setScore(eaten);
      saveScore("snake", eaten);
      if (eaten === GOAL) return setPhase("won");
      refill();
      if (!gold && Math.floor(eaten / 5) > Math.floor(old / 5)) gold = { ...freeSpot(), left: 8 };
      if (Math.floor(eaten / LEVEL) + 1 > stage) {
        stage++;
        setLevel(stage);
        for (let i = 0; i < 4; i++) conflicts.push(freeSpot(6));
        fx.say(origin.x + (cols * origin.size) / 2, origin.y + (rows * origin.size) / 3, `Level ${stage}: merge conflicts`, "#ff8296");
        fx.shake(10);
      }
    };

    return startLoop(canvas, (c, dt, width, height) => {
      wait += dt;
      clock += dt;
      sinceMeal += dt;
      const pace = 1 / Math.min(13, 6 + eaten * 0.2);
      if (wait > pace) {
        wait -= pace;
        move();
      }
      if (gold && (gold.left -= dt) <= 0) gold = null;

      const size = Math.min(width / cols, height / rows);
      const ox = (width - size * cols) / 2;
      const oy = (height - size * rows) / 2;
      origin = { x: ox, y: oy, size };
      const hue = 150 + (stage - 1) * 55;
      c.fillStyle = "#07040f";
      c.fillRect(0, 0, width, height);
      c.save();
      fx.move(c, dt);

      const tile = (x: number, y: number, color: string, grow = 0) => {
        c.fillStyle = color;
        c.beginPath();
        c.roundRect(ox + x * size + 1.5 - grow, oy + y * size + 1.5 - grow, size - 3 + grow * 2, size - 3 + grow * 2, size * 0.2);
        c.fill();
      };
      const head = snake[0];
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          // The graph lights up around the snake, with a slow wave running through it.
          const near = Math.max(0, 1 - Math.hypot(x - head.x, y - head.y) / 7);
          const wave = Math.max(0, Math.sin(x * 0.35 + y * 0.25 - clock * 1.6)) * 3;
          tile(x, y, `hsl(${hue} ${28 + near * 22}% ${8 + near * 9 + wave}%)`);
        }
      }
      const glow = (color: string, amount: number) => {
        c.shadowColor = color;
        c.shadowBlur = amount;
      };
      const beat = Math.sin(clock * 5);
      for (const commit of commits) {
        glow(greens[commit.shade], 16);
        tile(commit.x, commit.y, greens[commit.shade], beat - 1);
      }
      if (gold && (gold.left > 2 || Math.floor(clock * 8) % 2)) {
        glow(GOLD, 30);
        tile(gold.x, gold.y, GOLD, 1 + beat * 2);
        const at = middleOf(gold);
        c.fillStyle = "#0a0613";
        c.font = `${size * 0.7}px ${font}`;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText("3", at.x, at.y);
        c.textAlign = "start";
      }
      for (const block of conflicts) {
        glow("#ff3d5c", 14);
        tile(block.x, block.y, "#a3203c");
        glow("transparent", 0);
        c.strokeStyle = "#ffb3c0";
        c.lineWidth = 2;
        const at = middleOf(block);
        c.beginPath();
        c.moveTo(at.x - size * 0.18, at.y - size * 0.18);
        c.lineTo(at.x + size * 0.18, at.y + size * 0.18);
        c.moveTo(at.x + size * 0.18, at.y - size * 0.18);
        c.lineTo(at.x - size * 0.18, at.y + size * 0.18);
        c.stroke();
      }

      // Slide each part between its last cell and its next, except across an edge.
      const t = Math.min(1, wait / pace);
      const points = snake.map((part, i) => {
        const from = before[i] ?? part;
        const jump = Math.abs(from.x - part.x) + Math.abs(from.y - part.y) > 1;
        return middleOf(jump ? part : { x: from.x + (part.x - from.x) * t, y: from.y + (part.y - from.y) * t });
      });
      c.lineCap = "round";
      for (let i = points.length - 1; i >= 0; i--) {
        const p = points[i];
        const next = points[i - 1] ?? p;
        const apart = Math.hypot(next.x - p.x, next.y - p.y) > size * 1.6;
        glow("#ff2d95", i ? 10 : 22);
        c.strokeStyle = i ? `hsl(${329 - i * 2.2} 100% ${Math.max(46, 68 - i * 0.7)}%)` : "#ffc4e1";
        c.lineWidth = size * Math.max(0.42, 0.8 - i * 0.012);
        c.beginPath();
        c.moveTo(p.x, p.y);
        c.lineTo(apart || !i ? p.x + 0.01 : next.x, apart || !i ? p.y : next.y);
        c.stroke();
      }
      glow("transparent", 0);
      c.fillStyle = "#0a0613";
      for (const side of [-1, 1]) {
        c.beginPath();
        c.arc(points[0].x + (way.x * 0.12 + way.y * 0.18 * side) * size, points[0].y + (way.y * 0.12 + way.x * 0.18 * side) * size, size * 0.09, 0, 7);
        c.fill();
      }
      fx.draw(c, dt, font, 26);
      c.restore();
    });
  }, [phase]);

  const pad = [
    { label: "Up", way: up, Icon: FaChevronUp, place: "col-start-2" },
    { label: "Left", way: left, Icon: FaChevronLeft, place: "col-start-1 row-start-2" },
    { label: "Down", way: down, Icon: FaChevronDown, place: "col-start-2 row-start-2" },
    { label: "Right", way: right, Icon: FaChevronRight, place: "col-start-3 row-start-2" },
  ];

  return (
    <GameFrame
      id="snake"
      accent="#5ff0b0"
      how="Steer the snake over the contribution graph and eat green commits. Gold ones are worth three but fade fast. Every ten commits brings new merge conflicts to avoid."
      controls="Arrow keys or WASD, or swipe on a phone. The edges wrap around."
      phase={phase}
      score={score}
      unit={`of ${GOAL} commits`}
      result={score / GOAL}
      hud={<span className="font-game text-2xl leading-none text-soft">Level {level}</span>}
      ending={phase === "won" ? "Thirty commits in one sitting. Time for a pull request." : `Merge conflict after ${score} ${score === 1 ? "commit" : "commits"}.`}
      onQuit={() => setPhase("ready")}
      onPlay={() => {
        setScore(0);
        setLevel(1);
        setPhase("playing");
        requestAnimationFrame(() => canvasRef.current?.focus({ preventScroll: true }));
      }}
    >
      <div className="flex h-full flex-col">
      <canvas
        ref={canvasRef}
        tabIndex={0}
        role="application"
        aria-label="Contribution graph. Steer the snake with the arrow keys."
        onKeyDown={(e) => {
          const way = keys[e.key] ?? keys[e.key.toLowerCase()];
          if (phase !== "playing" || !way) return;
          e.preventDefault();
          if (!e.repeat) turn.current(way);
        }}
        onPointerDown={(e) => {
          swipe.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerMove={(e) => {
          if (!swipe.current) return;
          const dx = e.clientX - swipe.current.x;
          const dy = e.clientY - swipe.current.y;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
          turn.current(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? right : left) : dy > 0 ? down : up);
          swipe.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={() => {
          swipe.current = null;
        }}
        className="block min-h-0 w-full flex-1 touch-none font-game outline-none"
      />
      <div className="mx-auto grid w-max shrink-0 grid-cols-3 gap-2 py-3 md:hidden">
        {pad.map(({ label, way, Icon, place }) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            onPointerDown={() => turn.current(way)}
            onClick={(e) => e.detail === 0 && turn.current(way)}
            className={`grid size-14 touch-manipulation place-items-center rounded-xl border border-line bg-raised active:bg-line ${place}`}
          >
            <Icon aria-hidden />
          </button>
        ))}
      </div>
      </div>
    </GameFrame>
  );
}
