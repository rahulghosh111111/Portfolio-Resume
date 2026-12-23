"use client";

import { useEffect, useRef } from "react";
import { prefersCalm } from "./fx";
import { startLoop } from "./loop";

const colors = ["#ff6bb5", "#b69aff", "#ffd27a", "#5ff0b0", "#8fd3f7"];

export function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || prefersCalm()) return;
    const paper = Array.from({ length: 110 }, (_, i) => ({
      x: Math.random(), y: -Math.random() * 1.2, speed: 0.25 + Math.random() * 0.3, turn: Math.random() * 6, color: colors[i % 5],
    }));
    return startLoop(canvas, (c, dt, width, height) => {
      c.clearRect(0, 0, width, height);
      for (const p of paper) {
        p.y += p.speed * dt;
        p.turn += dt * 5;
        c.fillStyle = p.color;
        c.fillRect(p.x * width + Math.sin(p.turn) * 14, p.y * height, 3 + Math.abs(Math.cos(p.turn)) * 7, 9);
      }
    });
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}
