import { COLS, ROWS, TILE, groundAt, noise, type Look, type Place, type PlaceId } from "@/lib/town";

/* Every picture in the town is painted here from rectangles, so no image files are needed. */

type Ctx = CanvasRenderingContext2D;
const INK = "#120a26";
const GLOW = "#ffd27a";

export function sprite(width: number, height: number, paint: (c: Ctx) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext("2d");
  if (c) paint(c);
  return canvas;
}

export function box(c: Ctx, color: string, x: number, y: number, w: number, h: number) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}

const nightGround = {
  grass: ["#2a2259", "#2d2560"], tuft: "#41367f",
  water: "#1d3f80", bank: "#14295a", ripple: "#3b6db8",
  plaza: ["#6b5a99", "#75639f"], seam: "#594a84",
  path: "#5a4b86", pebble: "#6b5b99", hollow: "#4b3e73", kerb: "#43376a",
};
const dayGround: typeof nightGround = {
  grass: ["#7cc26a", "#84ca71"], tuft: "#5ba453",
  water: "#4fa8e0", bank: "#3a86bd", ripple: "#a5dcff",
  plaza: ["#e6d5bd", "#efe0ca"], seam: "#cdb899",
  path: "#e3c793", pebble: "#f0dbb0", hollow: "#cfae78", kerb: "#b9985f",
};

/** Daylight version of a sprite: lifts every colour except the dark outlines. */
export function daylight(source: HTMLCanvasElement) {
  return sprite(source.width, source.height, (c) => {
    c.drawImage(source, 0, 0);
    const image = c.getImageData(0, 0, source.width, source.height);
    const d = image.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i] + d[i + 1] + d[i + 2] < 90) continue;
      d[i] = d[i] * 1.32 + 18;
      d[i + 1] = d[i + 1] * 1.36 + 16;
      d[i + 2] = d[i + 2] * 1.22 + 6;
    }
    c.putImageData(image, 0, 0);
  });
}

export const paintGround = (day: boolean) =>
  sprite(COLS * TILE, ROWS * TILE, (c) => {
    const g = day ? dayGround : nightGround;
    for (let ty = 0; ty < ROWS; ty++) {
      for (let tx = 0; tx < COLS; tx++) {
        const x = tx * TILE;
        const y = ty * TILE;
        const ground = groundAt(tx, ty);
        const n = noise(tx, ty, 1);
        if (ground === "grass") {
          box(c, g.grass[(tx + ty) % 2], x, y, TILE, TILE);
          if (n < 0.45) {
            const gx = x + 2 + Math.floor(n * 22);
            box(c, g.tuft, gx, y + 6, 1, 3);
            box(c, g.tuft, gx + 2, y + 5, 1, 4);
          }
          if (n > 0.9) {
            const petal = n > 0.95 ? "#ff6bb5" : "#b69aff";
            box(c, petal, x + 6, y + 6, 3, 1);
            box(c, petal, x + 7, y + 5, 1, 3);
            box(c, GLOW, x + 7, y + 6, 1, 1);
          }
        } else if (ground === "water") {
          box(c, g.water, x, y, TILE, TILE);
          if (groundAt(tx, ty - 1) !== "water") box(c, g.bank, x, y, TILE, 4);
          if (n < 0.5) box(c, g.ripple, x + 3, y + 8, 7, 1);
        } else if (ground === "plaza") {
          box(c, g.plaza[(tx + ty) % 2], x, y, TILE, TILE);
          box(c, g.seam, x, y + 15, TILE, 1);
          box(c, g.seam, x + 15, y, 1, TILE);
        } else {
          box(c, g.path, x, y, TILE, TILE);
          if (n < 0.5) box(c, g.pebble, x + 3 + Math.floor(n * 12), y + 5, 3, 2);
          if (n > 0.6) box(c, g.hollow, x + 9, y + 10, 3, 2);
          if (groundAt(tx, ty - 1) === "grass") box(c, g.kerb, x, y, TILE, 2);
          if (groundAt(tx - 1, ty) === "grass") box(c, g.kerb, x, y, 2, TILE);
          if (groundAt(tx + 1, ty) === "grass") box(c, g.kerb, x + 14, y, 2, TILE);
        }
      }
    }
  });

export const paintTree = (kind: number) =>
  sprite(20, 28, (c) => {
    box(c, "rgb(10 6 19 / 0.4)", 3, 24, 14, 3);
    box(c, "#4a3049", 8, 18, 4, 8);
    const [dark, mid, light] = kind ? ["#6d2a68", "#a03f8c", "#d765b0"] : ["#174a53", "#23706c", "#3a9a86"];
    box(c, INK, 3, 3, 14, 17);
    box(c, INK, 1, 7, 18, 10);
    box(c, dark, 4, 4, 12, 15);
    box(c, dark, 2, 8, 16, 8);
    box(c, mid, 4, 4, 11, 10);
    box(c, mid, 2, 8, 12, 5);
    box(c, light, 6, 5, 5, 2);
    box(c, light, 4, 8, 3, 2);
    box(c, light, 11, 10, 2, 2);
  });

export const paintLamp = () =>
  sprite(8, 26, (c) => {
    box(c, INK, 3, 6, 2, 19);
    box(c, INK, 1, 24, 6, 2);
    box(c, INK, 0, 0, 8, 8);
    box(c, GLOW, 1, 1, 6, 6);
    box(c, "#fff3d0", 2, 2, 3, 3);
  });

interface Shell {
  roof: string;
  roofDark: string;
  wall: string;
  wallDark: string;
  roofHeight: number;
}

function shell(c: Ctx, W: number, H: number, s: Shell) {
  box(c, INK, 0, 0, W, H);
  box(c, s.roof, 1, 1, W - 2, s.roofHeight);
  for (let y = 6; y < s.roofHeight - 3; y += 6) box(c, s.roofDark, 1, y, W - 2, 1);
  box(c, s.roofDark, 1, s.roofHeight - 3, W - 2, 3);
  box(c, s.wall, 2, s.roofHeight + 1, W - 4, H - s.roofHeight - 2);
  box(c, s.wallDark, 2, s.roofHeight + 1, W - 4, 3);
  box(c, s.wallDark, 2, H - 4, W - 4, 3);
}

function pane(c: Ctx, lit: boolean, x: number, y: number, w: number, h: number) {
  box(c, INK, x - 1, y - 1, w + 2, h + 2);
  box(c, lit ? GLOW : "#2c2456", x, y, w, h);
  box(c, lit ? "#fff0c4" : "#3d3372", x, y, Math.ceil(w / 2) - 1, Math.ceil(h / 2) - 1);
  box(c, INK, x + Math.floor(w / 2), y, 1, h);
}

function entrance(c: Ctx, lit: boolean, column: number, H: number) {
  const x = column * TILE + 1;
  box(c, INK, x, H - 20, 14, 20);
  box(c, lit ? GLOW : "#54408a", x + 1, H - 19, 12, 19);
  box(c, lit ? "#ffb85c" : "#453377", x + 7, H - 19, 1, 19);
  box(c, lit ? INK : GLOW, x + 5, H - 9, 1, 2);
}

function awning(c: Ctx, x: number, y: number, w: number, a: string, b: string) {
  for (let i = 0; i < w; i += 6) {
    const color = (i / 6) % 2 ? a : b;
    box(c, color, x + i, y, Math.min(6, w - i), 7);
    box(c, color, x + i + 1, y + 7, Math.min(4, Math.max(0, w - i - 2)), 1);
  }
}

const fronts: Record<PlaceId, (c: Ctx, W: number, H: number, lit: boolean) => void> = {
  arcade(c, W, H, lit) {
    shell(c, W, H, { roof: "#c23b8a", roofDark: "#922a6b", wall: "#4a2c78", wallDark: "#392160", roofHeight: 40 });
    // Marquee with a game controller.
    box(c, INK, 30, 12, W - 60, 34);
    box(c, lit ? "#ffe3f2" : "#7d3a72", 32, 14, W - 64, 30);
    const pad = lit ? "#c23b8a" : "#3a1c4a";
    box(c, pad, 54, 22, 36, 12);
    box(c, pad, 50, 26, 10, 12);
    box(c, pad, 84, 26, 10, 12);
    const key = lit ? "#ffe3f2" : "#7d3a72";
    box(c, key, 57, 27, 7, 2);
    box(c, key, 59, 25, 2, 6);
    box(c, key, 80, 25, 3, 3);
    box(c, key, 84, 29, 3, 3);
    for (let x = 31; x < W - 32; x += 8) {
      box(c, lit ? GLOW : "#5a4632", x, 12, 3, 2);
      box(c, lit ? GLOW : "#5a4632", x, 44, 3, 2);
    }
    pane(c, lit, 10, 58, 18, 18);
    pane(c, lit, 36, 58, 18, 18);
    pane(c, lit, W - 54, 58, 18, 18);
    pane(c, lit, W - 28, 58, 18, 18);
  },
  ira(c, W, H, lit) {
    // A broadcast tower standing on a small studio.
    box(c, INK, 34, 0, 12, 60);
    for (let y = 6; y < 58; y += 9) {
      box(c, "#b69aff", 35, y, 10, 2);
      box(c, "#7a61c4", 37, y + 2, 2, 7);
      box(c, "#7a61c4", 41, y + 2, 2, 7);
    }
    box(c, INK, 36, 0, 8, 7);
    box(c, lit ? "#ff6bb5" : "#6a3560", 37, 1, 6, 5);
    c.save();
    c.translate(0, 54);
    shell(c, W, H - 54, { roof: "#7a61c4", roofDark: "#5b46a0", wall: "#3a2a72", wallDark: "#2c1f5a", roofHeight: 24 });
    c.restore();
    const wave = [3, 6, 10, 5, 12, 7, 4, 9, 5];
    wave.forEach((h, i) => box(c, lit ? "#ff6bb5" : "#8f7ad0", 23 + i * 4, 68 - h / 2, 2, h));
    pane(c, lit, 8, 92, 16, 16);
    pane(c, lit, W - 24, 92, 16, 16);
  },
  office(c, W, H, lit) {
    shell(c, W, H, { roof: "#4c78c9", roofDark: "#365a9e", wall: "#3c4a86", wallDark: "#2e3a6c", roofHeight: 12 });
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 5; col++) {
        // A few dark windows make it look lived in.
        pane(c, lit && (row * 5 + col) % 7 !== 3, 9 + col * 20, 20 + row * 21, 13, 13);
      }
    }
    pane(c, lit, 10, 88, 26, 14);
    pane(c, lit, W - 38, 88, 26, 14);
  },
  university(c, W, H, lit) {
    shell(c, W, H, { roof: "#2f8577", roofDark: "#226257", wall: "#8a7bb8", wallDark: "#6d5f9b", roofHeight: 34 });
    // Clock dome, pediment and columns.
    box(c, INK, 56, 4, 32, 34);
    box(c, "#a99ad4", 58, 6, 28, 30);
    box(c, INK, 65, 11, 14, 14);
    box(c, lit ? GLOW : "#cfc4ee", 66, 12, 12, 12);
    box(c, INK, 71, 14, 1, 5);
    box(c, INK, 71, 18, 4, 1);
    for (const x of [8, 32, 54, 84, 108, 130]) {
      box(c, INK, x - 1, 38, 8, H - 41);
      box(c, "#d6cbf2", x, 38, 6, H - 42);
      box(c, "#a99ad4", x + 4, 38, 2, H - 42);
    }
    for (const x of [18, 42, 94, 118]) pane(c, lit, x, 50, 10, 24);
  },
  tools(c, W, H, lit) {
    shell(c, W, H, { roof: "#d07a3f", roofDark: "#a35a2b", wall: "#6b4560", wallDark: "#54344c", roofHeight: 30 });
    // Spanner sign.
    box(c, INK, 28, 5, 40, 18);
    box(c, lit ? GLOW : "#8a6a8f", 30, 7, 36, 14);
    box(c, INK, 40, 13, 17, 3);
    box(c, INK, 35, 10, 6, 3);
    box(c, INK, 35, 16, 6, 3);
    box(c, INK, 33, 11, 3, 7);
    box(c, INK, 56, 11, 5, 7);
    awning(c, 4, 34, W - 8, "#f0e6ff", "#d07a3f");
    pane(c, lit, 8, 50, 18, 16);
    pane(c, lit, 54, 50, 30, 16);
  },
  cafe(c, W, H, lit) {
    shell(c, W, H, { roof: "#a8465f", roofDark: "#813249", wall: "#7a4a4f", wallDark: "#613a40", roofHeight: 30 });
    box(c, INK, 34, 4, 28, 20);
    box(c, "#f0e6ff", 38, 10, 15, 10);
    box(c, "#f0e6ff", 53, 12, 4, 2);
    box(c, "#f0e6ff", 55, 12, 2, 6);
    box(c, "#f0e6ff", 53, 16, 4, 2);
    box(c, "#6b3a2f", 40, 11, 11, 2);
    awning(c, 4, 34, W - 8, "#ffe3f2", "#ff6bb5");
    pane(c, lit, 8, 50, 18, 16);
    pane(c, lit, 54, 50, 30, 16);
  },
  post(c, W, H, lit) {
    shell(c, W, H, { roof: "#c9485b", roofDark: "#9a3345", wall: "#5b4a94", wallDark: "#473a78", roofHeight: 30 });
    // Envelope sign.
    box(c, INK, 40, 4, 32, 21);
    box(c, lit ? "#fff3d0" : "#b9adcd", 42, 6, 28, 17);
    for (let i = 0; i < 9; i++) {
      box(c, "#c9485b", 42 + i, 6 + i, 2, 1);
      box(c, "#c9485b", 68 - i, 6 + i, 2, 1);
    }
    pane(c, lit, 10, 46, 26, 18);
    pane(c, lit, W - 42, 46, 32, 18);
  },
};

export const paintPlace = (p: Place, lit: boolean) =>
  sprite(p.w * TILE, p.h * TILE, (c) => {
    fronts[p.id](c, p.w * TILE, p.h * TILE, lit);
    entrance(c, lit, p.door - p.x, p.h * TILE);
  });

export type Facing = "up" | "down" | "left" | "right";

const shade = (hex: string) =>
  `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.8).toString(16).padStart(2, "0")).join("")}`;

/** A person, 14 by 20 pixels, feet at (x, y). `stride` is 0 when standing, 1 or 2 mid-step. */
export function drawPerson(c: Ctx, x: number, y: number, facing: Facing, stride: number, look: Look, crown = false) {
  const left = Math.round(x) - 7;
  const top = Math.round(y) - 20 - (stride ? 1 : 0);
  const b = (color: string, bx: number, by: number, w: number, h: number) => box(c, color, left + bx, top + by, w, h);
  const dark = shade(look.top);
  box(c, "rgb(10 6 19 / 0.45)", left + 2, Math.round(y) - 2, 10, 3);
  b("#1d2b5c", 4, 15, 3, stride === 1 ? 3 : 5);
  b("#1d2b5c", 7, 15, 3, stride === 2 ? 3 : 5);
  if (look.style === "bun") {
    b(INK, 4, -3, 6, 4);
    b(look.hair, 5, -2, 4, 3);
  }
  b(INK, 1, 0, 12, 10);
  b(INK, 2, 9, 10, 7);
  b(look.top, 3, 9, 8, 6);
  b(dark, 3, 9, 8, 1);
  b(dark, 3, 13, 8, 2);
  b(look.hair, 2, 1, 10, 8);
  if (look.style === "long") {
    b(INK, 0, 3, 14, 10);
    b(look.hair, 1, 2, 12, 10);
    if (facing !== "up") b(look.top, 4, 9, 6, 4);
  }
  if (facing !== "up") {
    const shift = facing === "left" ? -1 : facing === "right" ? 1 : 0;
    const face = shift > 0 ? 5 : 3;
    const span = shift ? 7 : 8;
    b(look.skin, face, 4, span, 5);
    if (look.beard) b(look.hair, face, 7, span, 2);
    if (shift <= 0) b(INK, 4, 5, 1, 2);
    if (shift >= 0) b(INK, 9, 5, 1, 2);
    if (look.glasses) {
      for (const lens of shift < 0 ? [3] : shift > 0 ? [8] : [3, 8]) {
        b(INK, lens, 4, 3, 3);
        b("#a8d4ff", lens + 1, 5, 1, 1);
      }
      if (!shift) b(INK, 6, 5, 2, 1);
    }
  }
  if (look.style === "cap") {
    b(INK, 1, -1, 12, 5);
    b(look.top, 2, 0, 10, 3);
    b(dark, facing === "left" ? 0 : facing === "right" ? 7 : 2, 3, facing === "up" ? 0 : facing === "down" ? 10 : 7, 1);
  }
  if (crown) {
    b(INK, 2, -4, 10, 5);
    b(GLOW, 3, -1, 8, 1);
    for (const spike of [3, 6, 10]) b(GLOW, spike, -3, spike === 6 ? 2 : 1, 3);
  }
  // Swinging arms.
  b(dark, 1, 10 + (stride === 1 ? 1 : 0), 2, 4);
  b(dark, 11, 10 + (stride === 2 ? 1 : 0), 2, 4);
}

/** Speech bubble that marks someone to talk to. */
export function drawBubble(c: Ctx, x: number, y: number) {
  box(c, INK, x - 6, y - 8, 12, 9);
  box(c, "#f5f0fb", x - 5, y - 7, 10, 7);
  box(c, "#f5f0fb", x - 1, y, 2, 2);
  for (const dot of [-3, 0, 3]) box(c, INK, x + dot - 1, y - 4, 1, 1);
}

export function drawStar(c: Ctx, x: number, y: number) {
  const rows = [[4, 2], [4, 2], [3, 4], [0, 10], [1, 8], [2, 6], [2, 6], [1, 3], [6, 3]];
  const lines = [0, 1, 2, 3, 4, 5, 6, 7, 7];
  rows.forEach(([rx, w], i) => box(c, INK, x - 6 + rx, y + lines[i] - 1, w + 2, 3));
  rows.forEach(([rx, w], i) => box(c, GLOW, x - 5 + rx, y + lines[i], w, 1));
  box(c, "#fff3d0", x - 1, y + 2, 2, 2);
}

export function drawCat(c: Ctx, x: number, y: number, flip: boolean, moving: boolean, time: number) {
  const left = Math.round(x) - 6;
  const top = Math.round(y) - 9;
  const b = (color: string, bx: number, by: number, w: number, h: number) =>
    box(c, color, flip ? left + 12 - bx - w : left + bx, top + by, w, h);
  const step = moving && Math.floor(time * 9) % 2;
  b("#f2a65a", 2, 4, 7, 4);
  b("#d9833b", 4, 4, 1, 2);
  b("#d9833b", 6, 4, 1, 2);
  b("#f2a65a", 8, 1, 4, 5);
  b("#f2a65a", 8, 0, 1, 1);
  b("#f2a65a", 11, 0, 1, 1);
  b(INK, 10, 3, 1, 1);
  b("#f2a65a", 0, Math.sin(time * 3) > 0 ? 1 : 2, 2, 4);
  b("#d9833b", step ? 3 : 2, 8, 1, 1);
  b("#d9833b", step ? 7 : 8, 8, 1, 1);
}

export const paintGlow = (radius: number, rgb: string, strength: number) =>
  sprite(radius * 2, radius * 2, (c) => {
    const g = c.createRadialGradient(radius, radius, 0, radius, radius, radius);
    g.addColorStop(0, `rgb(${rgb} / ${strength})`);
    g.addColorStop(1, `rgb(${rgb} / 0)`);
    c.fillStyle = g;
    c.fillRect(0, 0, radius * 2, radius * 2);
  });
