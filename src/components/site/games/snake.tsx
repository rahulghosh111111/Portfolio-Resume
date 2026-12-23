"use client";

import { useEffect, useRef, useState } from "react";
import { FaChevronDown, FaChevronLeft, FaChevronRight, FaChevronUp } from "react-icons/fa";
import { saveScore } from "@/lib/games";
import { GameFrame, type Phase } from "./frame";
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
const ROWS = 12;
const GOAL = 30;
const greens = ["#1f7a57", "#36b583", "#5ff0b0"];

export function SnakeGame() {
  const [phase, setPhase] = useState<Phase>("ready");
  const [score, setScore] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const turn = useRef<(way: Cell) => void>(() => {});
  const swipe = useRef<Cell | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (phase !== "playing" || !canvas) return;
    const cols = canvas.clientWidth < 600 ? 14 : 30;
    let snake: Cell[] = [3, 2, 1].map((x) => ({ x, y: 5 }));
    let way = right;
    const queue: Cell[] = [];
    let wait = 0;
    let eaten = 0;
    let commits: (Cell & { shade: number })[] = [];

    const refill = () => {
      while (commits.length < 4) {
        const spot = { x: Math.floor(Math.random() * cols), y: Math.floor(Math.random() * ROWS) };
        if ([...snake, ...commits].some((c) => c.x === spot.x && c.y === spot.y)) continue;
        commits.push({ ...spot, shade: Math.floor(Math.random() * 3) });
      }
    };
    refill();

    turn.current = (next) => {
      const facing = queue.at(-1) ?? way;
      if (queue.length < 3 && next.x !== -facing.x && next !== facing) queue.push(next);
    };

    const move = () => {
      way = queue.shift() ?? way;
      const head = { x: (snake[0].x + way.x + cols) % cols, y: (snake[0].y + way.y + ROWS) % ROWS };
      const meal = commits.find((c) => c.x === head.x && c.y === head.y);
      const body = meal ? snake : snake.slice(0, -1);
      if (body.some((s) => s.x === head.x && s.y === head.y)) {
        saveScore("snake", eaten);
        setPhase("lost");
        return;
      }
      snake = [head, ...body];
      if (!meal) return;
      commits = commits.filter((c) => c !== meal);
      eaten++;
      setScore(eaten);
      saveScore("snake", eaten);
      if (eaten === GOAL) setPhase("won");
      refill();
    };

    return startLoop(canvas, (c, dt, width, height) => {
      wait += dt;
      const pace = 1 / Math.min(13, 6.5 + eaten * 0.22);
      if (wait > pace) {
        wait -= pace;
        move();
      }
      c.fillStyle = "#0a0613";
      c.fillRect(0, 0, width, height);
      const size = Math.min(width / cols, height / ROWS);
      const ox = (width - size * cols) / 2;
      const oy = (height - size * ROWS) / 2;
      const cell = (x: number, y: number, color: string) => {
        c.fillStyle = color;
        c.beginPath();
        c.roundRect(ox + x * size + 1.5, oy + y * size + 1.5, size - 3, size - 3, 4);
        c.fill();
      };
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < cols; x++) cell(x, y, "#1a1230");
      for (const commit of commits) cell(commit.x, commit.y, greens[commit.shade]);
      snake.forEach((s, i) => cell(s.x, s.y, i ? `hsl(329 100% ${Math.max(38, 70 - i * 1.2)}%)` : "#ffc4e1"));
      const eye = (dx: number, dy: number) => {
        c.fillStyle = "#0a0613";
        c.fillRect(ox + (snake[0].x + dx) * size - 2, oy + (snake[0].y + dy) * size - 2, 4, 4);
      };
      eye(0.5 + way.x * 0.15 + way.y * 0.2, 0.5 + way.y * 0.15 + way.x * 0.2);
      eye(0.5 + way.x * 0.15 - way.y * 0.2, 0.5 + way.y * 0.15 - way.x * 0.2);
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
      how="Steer the snake over the contribution graph and eat the green commits. Use the arrow keys, or swipe. Edges wrap around."
      phase={phase}
      score={score}
      unit={`of ${GOAL} commits`}
      ending={phase === "won" ? "Thirty commits in one sitting. Time for a pull request." : `Merge conflict after ${score} ${score === 1 ? "commit" : "commits"}.`}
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
        className={`block aspect-[14/12] w-full rounded-xl sm:aspect-[30/12] ${phase === "playing" ? "touch-none" : ""}`}
      />
      <div className="mx-auto mt-4 grid w-max grid-cols-3 gap-2 md:hidden">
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
    </GameFrame>
  );
}
