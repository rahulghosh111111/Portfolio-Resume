"use client";

import { useEffect, useRef, useState } from "react";
import { FaShieldAlt } from "react-icons/fa";
import { saveScore } from "@/lib/games";
import { effects } from "@/lib/music";
import { lookStore } from "@/lib/town";
import { box, drawCat, drawPerson } from "../town/art";
import { GameFrame, type Phase } from "./frame";
import { createFx, mix } from "./fx";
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
/** A good round, used for the grade. */
const PAR = 420;

// One long day: morning in 2022, night by the finish.
const skies = [
  { top: "#7cc4f2", low: "#ffe2b8", far: "#8fb7dc", near: "#6d97c4" },
  { top: "#4fa8ea", low: "#c4eafc", far: "#8dbbe2", near: "#6796c6" },
  { top: "#5b3a8c", low: "#ff9d6b", far: "#9a5a8f", near: "#6b3d78" },
  { top: "#0d0a2a", low: "#3a2a72", far: "#2a2058", near: "#1a1440" },
];

interface Coin {
  at: number; lift: number; got: boolean; shield?: boolean;
}

export function RunGame() {
  const [phase, setPhase] = useState<Phase>("ready");
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(LIVES);
  const [shielded, setShielded] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const jump = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    if (phase !== "playing" || !canvas) return;
    const look = lookStore.get();
    const font = getComputedStyle(canvas).fontFamily;
    const fx = createFx(300, 0.4);
    let distance = 0;
    let lift = 0;
    let velocity = 0;
    let wish = 0;
    let jumps = 0;
    let safe = 0;
    let clock = 0;
    let hearts = LIVES;
    let shield = false;
    let points = 0;
    let combo = 0;
    const bugs: { at: number; tall: boolean; done: boolean }[] = [];
    const coins: Coin[] = [];
    for (let at = 260; at < FINISH - 120; at += 98 + at * 0.008 + Math.random() * 75) {
      const tall = at > 900 && Math.random() < 0.35;
      bugs.push({ at, tall, done: false });
      // Coins trace the jump over about half of the bugs.
      if (Math.random() < 0.55) for (const [dx, up] of [[-16, 20], [0, 30], [16, 20]]) coins.push({ at: at + dx, lift: up, got: false });
    }
    for (const at of [1250, 2300]) coins.push({ at, lift: 38, got: false, shield: true });

    const gain = (amount: number) => {
      points += amount;
      setScore(points);
    };
    jump.current = () => {
      wish = 0.12;
    };

    return startLoop(canvas, (c, dt, screenWidth, screenHeight) => {
      // The world is drawn in art pixels, each a few screen pixels wide.
      const zoom = Math.max(2, Math.min(5, Math.floor(Math.min(screenWidth / 170, screenHeight / 150))));
      const width = screenWidth / zoom;
      const height = screenHeight / zoom;
      const floor = Math.round(height - Math.max(24, height * 0.2));
      const done = Math.min(1, distance / FINISH);
      const wasLift = lift;
      clock += dt;
      distance += dt * (80 + distance * 0.015);
      wish = Math.max(0, wish - dt);
      safe = Math.max(0, safe - dt);
      if (wish && jumps < 2) {
        velocity = jumps ? 158 : 178;
        jumps++;
        wish = 0;
        effects.cue("hop");
        fx.burst(HERO, floor - lift, "#f5f0fb", 6, 40);
      }
      if (lift > 0 || velocity > 0) {
        lift = Math.max(0, lift + velocity * dt);
        velocity = lift ? velocity - 540 * dt : 0;
        if (!lift) {
          jumps = 0;
          if (wasLift) fx.burst(HERO, floor, "#d9b487", 6, 35);
        }
      }

      for (const bug of bugs) {
        const gap = bug.at - distance;
        if (!bug.done && gap < -12) {
          bug.done = true;
          combo++;
          gain(10);
          if (combo % 5 === 0) {
            gain(20);
            fx.say(HERO + 20, floor - 60, `Streak ${combo} +20`, "#ffd27a");
            effects.cue("good", combo / 5);
          }
        }
        if (bug.done || safe || Math.abs(gap) > 9 || lift > (bug.tall ? 16 : 8)) continue;
        bug.done = true;
        safe = 1.2;
        combo = 0;
        fx.shake(7);
        fx.burst(HERO, floor - 8, "#e23a4e", 22, 110);
        effects.cue("bad");
        if (shield) {
          shield = false;
          setShielded(false);
          fx.say(HERO + 20, floor - 50, "Shield used", "#b69aff");
          continue;
        }
        hearts--;
        setLives(hearts);
        if (!hearts) {
          saveScore("run", points);
          setPhase("lost");
        }
      }
      for (const coin of coins) {
        if (coin.got || Math.abs(coin.at - distance) > 10 || Math.abs(coin.lift - lift - 10) > 17) continue;
        coin.got = true;
        fx.burst(HERO, floor - coin.lift, coin.shield ? "#b69aff" : "#ffd27a", coin.shield ? 24 : 7, 70);
        if (coin.shield) {
          shield = true;
          setShielded(true);
          fx.say(HERO + 20, floor - 60, "Ira shield", "#b69aff");
          effects.cue("good", 7);
        } else {
          gain(5);
          effects.cue("tick");
        }
      }
      if (distance > FINISH && hearts) {
        points += hearts * 25;
        setScore(points);
        saveScore("run", points);
        setPhase("won");
      }

      const leg = Math.min(skies.length - 1.001, done * (skies.length - 1));
      const from = skies[Math.floor(leg)];
      const to = skies[Math.floor(leg) + 1];
      const tone = (part: keyof typeof from) => mix(from[part], to[part], leg % 1);
      const night = Math.max(0, done * 3 - 1.7) / 1.3;

      c.save();
      c.scale(zoom, zoom);
      const sky = c.createLinearGradient(0, 0, 0, floor);
      sky.addColorStop(0, tone("top"));
      sky.addColorStop(1, tone("low"));
      c.fillStyle = sky;
      c.fillRect(0, 0, width, height);
      fx.move(c, dt);
      if (night > 0) {
        c.globalAlpha = night;
        for (let i = 0; i < 40; i++) box(c, "#ffffff", (i * i * 37 + i * 91) % width, (i * i * 17 + i * 43) % (floor * 0.6), 1, 1);
        c.globalAlpha = 1;
      }
      // The sun sets as the moon comes up.
      const sunY = floor * (0.22 + done * 1.1);
      if (sunY < floor + 14) {
        box(c, "#fff3d0", width * 0.72 - 9, sunY - 7, 18, 14);
        box(c, "#fff3d0", width * 0.72 - 7, sunY - 9, 14, 18);
      }
      if (night > 0) {
        const moonY = floor * (0.75 - night * 0.5);
        box(c, "#f5f0fb", width * 0.3 - 6, moonY - 8, 12, 16);
        box(c, "#f5f0fb", width * 0.3 - 8, moonY - 6, 16, 12);
        box(c, "#c9bfe0", width * 0.3 - 3, moonY - 2, 4, 4);
      }

      const scroll = (every: number, rate: number, paint: (x: number, i: number) => void) => {
        const offset = distance * rate;
        for (let i = Math.floor(offset / every) - 1; i * every - offset < width + every; i++) paint(Math.round(i * every - offset), i);
      };
      const cloud = mix("#ffffff", "#5b4a8c", night);
      scroll(110, 0.08, (x, i) => {
        const y = floor * 0.18 + (Math.abs(i * 7) % 3) * 14;
        box(c, cloud, x, y, 30, 6);
        box(c, cloud, x + 6, y - 4, 15, 5);
      });
      const windows = mix("#ffffff", "#ffd27a", Math.min(1, night * 2));
      const buildings = (every: number, rate: number, color: string, tall: number, glass: number) =>
        scroll(every, rate, (x, i) => {
          const h = tall * (0.5 + (Math.abs(i * 13) % 5) * 0.16);
          box(c, color, x, floor - h, every - 8, h);
          if (Math.abs(i) % 3 === 0) box(c, color, x + every / 2 - 5, floor - h - 8, 2, 8);
          c.globalAlpha = glass;
          for (let wy = 6; wy < h - 6; wy += 9) {
            for (let wx = 5; wx < every - 14; wx += 8) if ((i * 5 + wx + wy) % 3) box(c, windows, x + wx, floor - h + wy, 3, 4);
          }
          c.globalAlpha = 1;
        });
      buildings(38, 0.18, tone("far"), floor * 0.55, 0.12 + night * 0.25);
      buildings(52, 0.4, tone("near"), floor * 0.36, 0.2 + night * 0.6);

      const dim = (color: string) => mix(color, "#120a26", night * 0.45);
      scroll(74, 0.75, (x, i) => {
        box(c, dim("#6b4a3a"), x + 7, floor - 12, 4, 12);
        box(c, dim(i % 2 ? "#3f9d6b" : "#ff8fc4"), x, floor - 30, 18, 14);
        box(c, dim(i % 2 ? "#52b57f" : "#ffb3d9"), x + 3, floor - 34, 11, 8);
        box(c, dim("#3b2a58"), x + 44, floor - 32, 2, 32);
        box(c, "#fff3b0", x + 42, floor - 36, 6, 5);
        if (night <= 0) return;
        c.globalAlpha = night * 0.16;
        c.fillStyle = "#ffe9a0";
        c.beginPath();
        c.moveTo(x + 45, floor - 34);
        c.lineTo(x + 28, floor);
        c.lineTo(x + 62, floor);
        c.fill();
        c.globalAlpha = 1;
      });
      box(c, dim("#7cc26a"), 0, floor, width, 5);
      box(c, dim("#5ba453"), 0, floor + 5, width, 2);
      box(c, dim("#b98a58"), 0, floor + 7, width, height);
      scroll(23, 1, (x, i) => {
        box(c, dim("#9a7045"), x, floor + 12, 6, 2);
        box(c, dim("#a87c4c"), x + 11, floor + 19 + (Math.abs(i) % 3) * 5, 4, 2);
      });

      const sign = (at: number, year: string, text: string) => {
        const x = Math.round(HERO + at - distance);
        c.font = `10px ${font}`;
        const w = Math.ceil(Math.max(c.measureText(year).width, c.measureText(text).width)) + 12;
        if (x < -w - 10 || x > width + w) return;
        box(c, "#4a3049", x - 1, floor - 62, 3, 62);
        box(c, "#120a26", x - w / 2 - 1, floor - 89, w + 2, 28);
        box(c, "#f5f0fb", x - w / 2, floor - 88, w, 26);
        box(c, "#ff6bb5", x - w / 2, floor - 88, w, 2);
        c.textAlign = "center";
        c.textBaseline = "alphabetic";
        c.fillStyle = "#c23b8a";
        c.fillText(year, x, floor - 76);
        c.fillStyle = "#120a26";
        c.fillText(text, x, floor - 66);
        c.textAlign = "start";
      };
      for (const s of signs) sign(s.at, s.year, s.text);
      sign(FINISH, "Next stop", "Your team?");

      for (const coin of coins) {
        const x = Math.round(HERO + coin.at - distance);
        if (coin.got || x < -10 || x > width + 10) continue;
        const y = Math.round(floor - coin.lift - 4 + Math.sin(clock * 5 + coin.at) * 1.5);
        if (coin.shield) {
          box(c, "#120a26", x - 6, y - 7, 12, 12);
          box(c, "#b69aff", x - 5, y - 6, 10, 7);
          box(c, "#b69aff", x - 3, y + 1, 6, 3);
          box(c, "#f5f0fb", x - 3, y - 4, 2, 3);
          continue;
        }
        const w = Math.max(1, Math.round(Math.abs(Math.cos(clock * 4 + coin.at)) * 3));
        box(c, "#8a5a1c", x - w - 1, y - 4, w * 2 + 2, 8);
        box(c, "#ffd27a", x - w, y - 3, w * 2, 6);
      }
      const drawBug = (x: number, y: number, color: string) => {
        const wiggle = Math.floor(clock * 8) % 2;
        for (const foot of [-5, -1, 3]) box(c, "#120a26", x + foot + wiggle, y - 2, 1, 2);
        box(c, "#120a26", x - 7, y - 9, 14, 8);
        box(c, color, x - 6, y - 8, 12, 6);
        box(c, "#ffffff", x - 5, y - 8, 4, 1);
        box(c, "#120a26", x, y - 8, 1, 6);
        box(c, "#120a26", x - 4, y - 6, 2, 2);
        box(c, "#120a26", x + 3, y - 6, 2, 2);
        box(c, "#120a26", x - 9, y - 7, 3, 4);
      };
      for (const bug of bugs) {
        const x = Math.round(HERO + bug.at - distance);
        if (x < -20 || x > width + 20) continue;
        drawBug(x, floor, "#e23a4e");
        if (bug.tall) drawBug(x + (Math.floor(clock * 4) % 2), floor - 8, "#ff8a3d");
      }
      drawCat(c, HERO - 22, floor + 1, false, true, clock);
      c.globalAlpha = 0.25;
      box(c, "#120a26", HERO - 6 + lift * 0.08, floor + 1, 12 - lift * 0.16, 2);
      c.globalAlpha = 1;
      if (!safe || Math.floor(clock * 12) % 2) {
        const stride = lift ? 1 : 1 + (Math.floor(clock * 10) % 2);
        drawPerson(c, HERO, floor + 1 - lift, "right", stride, look);
      }
      if (shield) {
        c.strokeStyle = "#b69aff";
        c.globalAlpha = 0.6 + Math.sin(clock * 6) * 0.3;
        c.lineWidth = 1.5;
        c.beginPath();
        c.arc(HERO, floor - 10 - lift, 17, 0, 7);
        c.stroke();
        c.globalAlpha = 1;
      }
      fx.draw(c, dt, font, 11);
      box(c, "#120a26", 6, height - 9, width - 12, 5);
      box(c, "#ffd27a", 7, height - 8, (width - 14) * done, 3);
      c.restore();
    });
  }, [phase]);

  return (
    <GameFrame
      id="run"
      accent="#8fd3f7"
      how="Run from morning in 2022 to tonight. Jump the bugs, collect coins and catch Ira's shield. Five bugs in a row without a hit earns a bonus."
      controls="Press Space, click or tap to jump. Press again in the air for a double jump."
      phase={phase}
      score={score}
      unit="points"
      result={score / PAR}
      hud={
        <span className="flex items-center gap-2 text-2xl leading-none">
          {shielded && <FaShieldAlt aria-label="Shield ready" className="text-lg text-iris" />}
          <span aria-hidden className="tracking-tight text-hot">
            {"♥".repeat(lives)}
            <span className="text-line">{"♥".repeat(LIVES - lives)}</span>
          </span>
          <span className="sr-only">{lives} lives left</span>
        </span>
      }
      ending={phase === "won" ? "Made it. The next stop could be your team." : "The bugs won this time. The road is still there."}
      onQuit={() => setPhase("ready")}
      onPlay={() => {
        setScore(0);
        setLives(LIVES);
        setShielded(false);
        setPhase("playing");
        requestAnimationFrame(() => canvasRef.current?.focus({ preventScroll: true }));
      }}
    >
      <canvas
        ref={canvasRef}
        tabIndex={0}
        role="application"
        aria-label="Side-scrolling run. Press Space to jump."
        onPointerDown={() => jump.current()}
        onKeyDown={(e) => {
          if (phase !== "playing" || ![" ", "ArrowUp", "w"].includes(e.key)) return;
          e.preventDefault();
          if (!e.repeat) jump.current();
        }}
        className="block h-full w-full cursor-pointer touch-manipulation font-game outline-none select-none"
      />
    </GameFrame>
  );
}
