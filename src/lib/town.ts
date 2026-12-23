import { createStore } from "./store";

export const TILE = 16;
export const COLS = 46;
export const ROWS = 30;
export const START = { x: 22, y: 16 };

export type PlaceId = "arcade" | "ira" | "office" | "university" | "tools" | "cafe" | "post";

export interface Place {
  id: PlaceId;
  name: string;
  /** What the visitor learns inside. */
  about: string;
  /** Section of the page that covers the same ground in full. */
  anchor: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Column of the door, which sits in the bottom row of the building. */
  door: number;
}

export const places: Place[] = [
  { id: "arcade", name: "Arcade", about: "Projects", anchor: "#work", x: 18, y: 7, w: 9, h: 6, door: 22 },
  { id: "ira", name: "Ira's tower", about: "My voice assistant", anchor: "#ira", x: 33, y: 4, w: 5, h: 8, door: 35 },
  { id: "office", name: "Office", about: "Experience", anchor: "#background", x: 6, y: 5, w: 7, h: 7, door: 9 },
  { id: "university", name: "University", about: "Education", anchor: "#background", x: 3, y: 19, w: 9, h: 6, door: 7 },
  { id: "tools", name: "Tool shop", about: "Skills", anchor: "#tools", x: 16, y: 20, w: 6, h: 5, door: 18 },
  { id: "cafe", name: "Café", about: "Teammates", anchor: "#teammates", x: 26, y: 20, w: 6, h: 5, door: 28 },
  { id: "post", name: "Post office", about: "Contact", anchor: "#contact", x: 36, y: 20, w: 7, h: 5, door: 39 },
];

export type Ground = "grass" | "path" | "plaza" | "water";

/** Stable pseudo-random number in 0..1 for a tile, so the town looks the same on every visit. */
export function noise(x: number, y: number, seed = 0) {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

const inside = (x: number, y: number, left: number, top: number, right: number, bottom: number) =>
  x >= left && x <= right && y >= top && y <= bottom;

export function groundAt(x: number, y: number): Ground {
  if (Math.hypot((x - 41) / 3.6, (y - 14.5) / 2.9) < 1) return "water";
  if (inside(x, y, 19, 14, 26, 18)) return "plaza";
  const road =
    inside(x, y, 5, 15, 36, 16) ||
    inside(x, y, 5, 26, 41, 27) ||
    inside(x, y, 13, 15, 14, 27) ||
    inside(x, y, 33, 15, 34, 27);
  const doorstep = places.some((p) => {
    const front = p.y + p.h;
    return (x === p.door || x === p.door + 1) && y >= front && y <= (front < 15 ? 15 : 26);
  });
  return road || doorstep ? "path" : "grass";
}

export const fountain = { x: 23, y: 17, w: 2, h: 2 };

export const lamps = [
  { x: 12, y: 14 }, { x: 17, y: 14 }, { x: 28, y: 14 }, { x: 32, y: 14 }, { x: 15, y: 18 }, { x: 32, y: 18 },
  { x: 12, y: 25 }, { x: 23, y: 25 }, { x: 24, y: 25 }, { x: 35, y: 25 }, { x: 18, y: 19 }, { x: 27, y: 19 },
];

export type HairStyle = "short" | "long" | "bun" | "cap";

export interface Look {
  skin: string;
  hair: string;
  style: HairStyle;
  top: string;
  glasses: boolean;
  beard: boolean;
}

export const skins = ["#f0c39a", "#c98d62", "#a06a45", "#6b442e"];
export const hairs = ["#2b1a22", "#6b3a2f", "#c98a3c", "#b9adcd"];
export const tops = ["#ff6bb5", "#4c9be8", "#46b98a", "#ee6f1f", "#f0e6ff"];
export const styles: { id: HairStyle; label: string }[] = [
  { id: "short", label: "Short" },
  { id: "long", label: "Long" },
  { id: "bun", label: "Bun" },
  { id: "cap", label: "Cap" },
];

/** Rahul. New visitors start with this look until they choose their own look. */
export const defaultLook: Look = {
  skin: skins[0],
  hair: hairs[0],
  style: "cap",
  top: tops[3],
  glasses: true,
  beard: false,
};

export interface Person {
  id: string;
  name: string;
  x: number;
  y: number;
  look: Look;
  lines: string[];
}

export const people: Person[] = [
  {
    id: "gardener",
    name: "Gardener",
    x: 20,
    y: 17,
    look: { skin: skins[2], hair: hairs[3], style: "bun", top: tops[2], glasses: true, beard: false },
    lines: ["Welcome! Each building holds a part of Rahul's work. Walk in and its lights come on."],
  },
  {
    id: "developer",
    name: "Developer",
    x: 11,
    y: 13,
    look: { skin: skins[0], hair: hairs[2], style: "short", top: tops[1], glasses: true, beard: true },
    lines: [
      "Rahul works in Java, Spring Boot, Node.js and Next.js.",
      "The Tool shop has the full list, and the Office is right behind me.",
    ],
  },
  {
    id: "student",
    name: "Student",
    x: 10,
    y: 25,
    look: { skin: skins[1], hair: hairs[0], style: "long", top: tops[3], glasses: false, beard: false },
    lines: [
      "Exams again. At least K-Prep has the notes and past papers.",
      "Rahul builds and maintains it. You can see it in the Arcade.",
    ],
  },
  {
    id: "angler",
    name: "Angler",
    x: 37,
    y: 15,
    look: { skin: skins[3], hair: hairs[3], style: "cap", top: tops[4], glasses: false, beard: true },
    lines: ["Ira's tower only takes orders from its owner's voice.", "So I've stopped asking it for fish."],
  },
  {
    id: "courier",
    name: "Courier",
    x: 37,
    y: 25,
    look: { skin: skins[1], hair: hairs[1], style: "cap", top: tops[1], glasses: false, beard: false },
    lines: ["Got a message? Anything left at the Post office goes straight to Rahul's inbox."],
  },
];

export interface Star {
  id: number;
  x: number;
  y: number;
  /** Where the gardener says it fell. */
  hint: string;
  fact: string;
}

export const stars: Star[] = [
  { id: 1, x: 24, y: 22, hint: "between the Tool shop and the Café", fact: "Ira understands English, Hindi and Bengali." },
  { id: 2, x: 22, y: 5, hint: "behind the Arcade", fact: "K-Prep has passed 1,000 downloads and holds a 4.4-star rating." },
  { id: 3, x: 3, y: 13, hint: "in the west, below the Office", fact: "Rahul was promoted to full-stack developer at the Coding Ninjas KIIT Chapter in September 2023." },
  { id: 4, x: 15, y: 3, hint: "in the woods beside the Office", fact: "Amar Gram's catalogue has 1,019 products in 41 categories." },
  { id: 5, x: 42, y: 9, hint: "north of the pond", fact: "MILTON can use a whole computer, but it asks before it acts." },
  { id: 6, x: 44, y: 19, hint: "behind the Post office", fact: "Rahul went to school in Taldangra, West Bengal, before studying at KIIT University." },
  { id: 7, x: 3, y: 27, hint: "in the south-west, past the University", fact: "One of Rahul's side projects solves Rubik's cubes." },
  { id: 8, x: 29, y: 28, hint: "south of the Café", fact: "In Code-Colab, everyone in a room edits the same file at the same time." },
];

const at = (x: number, y: number) => y * COLS + x;

function build() {
  const blocked = new Set<number>();
  const trees: { x: number; y: number; kind: number }[] = [];
  for (const p of places) {
    for (let y = p.y; y < p.y + p.h; y++) {
      for (let x = p.x; x < p.x + p.w; x++) blocked.add(at(x, y));
    }
    blocked.delete(at(p.door, p.y + p.h - 1));
  }
  for (const l of [...lamps, ...people]) blocked.add(at(l.x, l.y));
  for (let y = fountain.y; y < fountain.y + fountain.h; y++) {
    for (let x = fountain.x; x < fountain.x + fountain.w; x++) blocked.add(at(x, y));
  }
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const ground = groundAt(x, y);
      if (ground === "water") blocked.add(at(x, y));
      if (ground !== "grass" || blocked.has(at(x, y))) continue;
      if (stars.some((s) => Math.abs(s.x - x) + Math.abs(s.y - y) < 2)) continue;
      const edge = x < 2 || y < 2 || x > COLS - 3 || y > ROWS - 2;
      // Keep one row clear below each building so its front stays visible.
      const nearFront = places.some((p) => inside(x, y, p.x - 1, p.y, p.x + p.w, p.y + p.h + 1));
      if (edge ? noise(x, y) < 0.86 : !nearFront && noise(x, y) < 0.17) {
        blocked.add(at(x, y));
        trees.push({ x, y, kind: noise(x, y, 3) < 0.35 ? 1 : 0 });
      }
    }
  }
  return { blocked, trees };
}

const map = build();
export const trees = map.trees;

export const walkable = (x: number, y: number) =>
  x >= 0 && y >= 0 && x < COLS && y < ROWS && !map.blocked.has(at(x, y));

export const doorAt = (x: number, y: number) => places.find((p) => p.door === x && p.y + p.h - 1 === y);
export const personAt = (x: number, y: number) => people.find((p) => p.x === x && p.y === y);
export const placeAt = (x: number, y: number) =>
  places.find((p) => inside(x, y, p.x, p.y, p.x + p.w - 1, p.y + p.h - 1));

export interface Tile {
  x: number;
  y: number;
}

/** Shortest walk between two tiles, or as close to the target as the map allows. */
export function route(from: Tile, to: Tile): Tile[] {
  const previous = new Map<number, number>([[at(from.x, from.y), -1]]);
  const queue = [from];
  let best = from;
  let bestGap = Infinity;
  for (const tile of queue) {
    const gap = Math.abs(tile.x - to.x) + Math.abs(tile.y - to.y);
    if (gap < bestGap) {
      best = tile;
      bestGap = gap;
    }
    if (gap === 0) break;
    for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const x = tile.x + dx;
      const y = tile.y + dy;
      if (!walkable(x, y) || previous.has(at(x, y))) continue;
      previous.set(at(x, y), at(tile.x, tile.y));
      queue.push({ x, y });
    }
  }
  const steps: Tile[] = [];
  for (let i = at(best.x, best.y); previous.get(i) !== -1; i = previous.get(i)!) {
    steps.unshift({ x: i % COLS, y: Math.floor(i / COLS) });
  }
  return steps;
}

/* What the visitor has done and chosen. All of it is kept between visits. */

const listOf = <T,>(all: T[]) => (saved: unknown) =>
  Array.isArray(saved) ? all.filter((item) => saved.includes(item)) : [];

const lights = createStore<PlaceId[]>("rahul-town-lights", [], listOf(places.map((p) => p.id)));
const found = createStore<number[]>("rahul-town-stars", [], listOf(stars.map((s) => s.id)));

export const dayStore = createStore("rahul-town-day", false, (saved) => saved === true);
export const lookStore = createStore<Look>("rahul-town-look", defaultLook, (saved) => {
  const s = (saved ?? {}) as Partial<Look>;
  const pick = <T,>(options: T[], value: unknown, other: T) => options.find((o) => o === value) ?? other;
  return {
    skin: pick(skins, s.skin, defaultLook.skin),
    hair: pick(hairs, s.hair, defaultLook.hair),
    style: pick(styles.map((o) => o.id), s.style, defaultLook.style),
    top: pick(tops, s.top, defaultLook.top),
    glasses: s.glasses === true,
    beard: s.beard === true,
  };
});

export function visit(id: PlaceId) {
  if (!lights.get().includes(id)) lights.set([...lights.get(), id]);
}

export function collect(id: number) {
  if (!found.get().includes(id)) found.set([...found.get(), id]);
}

export function resetTown() {
  lights.set([]);
  found.set([]);
}

export function useTown() {
  const lit = lights.useValue();
  const starsFound = found.useValue();
  return { lit, starsFound, complete: lit.length === places.length };
}
