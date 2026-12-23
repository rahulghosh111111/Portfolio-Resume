import {
  COLS, ROWS, START, TILE, defaultLook, doorAt, fountain, lamps, noise, people, personAt, placeAt, places, route,
  stars, trees, walkable, type Look, type Person, type PlaceId, type Star, type Tile,
} from "@/lib/town";
import {
  box, daylight, drawBubble, drawCat, drawPerson, drawStar, paintGlow, paintGround, paintLamp, paintPlace, paintTree, type Facing,
} from "./art";

const step: Record<Facing, Tile> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export interface TownEvents {
  onEnter: (id: PlaceId) => void;
  onTalk: (person: Person) => void;
  onStar: (star: Star) => void;
  onStep: () => void;
}

export interface TownEngine {
  /** Walk to a building and go in. */
  goTo: (id: PlaceId) => void;
  /** Walk towards a point given in CSS pixels from the canvas corner. */
  tap: (x: number, y: number) => void;
  press: (facing: Facing) => void;
  release: (facing?: Facing) => void;
  /** Go in, or start talking, if the visitor stands next to a door or a person. */
  knock: () => void;
  setLit: (ids: PlaceId[]) => void;
  setStars: (ids: number[]) => void;
  setLook: (look: Look) => void;
  setDay: (day: boolean) => void;
  setPlaying: (playing: boolean) => void;
  destroy: () => void;
}

export function createTown(
  canvas: HTMLCanvasElement,
  labels: Map<PlaceId, HTMLElement>,
  { onEnter, onTalk, onStar, onStep }: TownEvents,
): TownEngine {
  const ctx = canvas.getContext("2d", { alpha: false })!;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const paintAll = (day: boolean) => {
    const tone = day ? daylight : (art: HTMLCanvasElement) => art;
    return {
      ground: paintGround(day),
      trees: [tone(paintTree(0)), tone(paintTree(1))],
      lamp: tone(paintLamp()),
      fronts: new Map(
        places.map((p) => [p.id, { dark: tone(paintPlace(p, false)), lit: tone(paintPlace(p, true)) }]),
      ),
    };
  };
  const nightArt = paintAll(false);
  let dayArt: typeof nightArt | null = null;
  let art = nightArt;
  const lampGlow = paintGlow(44, "255 190 110", 0.34);
  const doorGlow = paintGlow(80, "255 180 100", 0.36);
  const selfGlow = paintGlow(52, "190 160 255", 0.2);

  let lit = new Set<PlaceId>();
  let collected = new Set<number>();
  let look = defaultLook;
  let day = false;
  let playing = false;
  let visible = true;
  let frame = 0;
  let last = 0;
  let clock = 0;
  let scale = 3;
  let width = 0;
  let height = 0;

  // The visitor stands on `tile` and may be on the way to `next`.
  let tile: Tile = { ...START };
  let next: Tile | null = null;
  let progress = 0;
  let facing: Facing = "down";
  let path: Tile[] = [];
  let hurry = false;
  let toMeet: Person | null = null;
  const turned = new Map<string, Facing>();
  let stride = 0;
  const held: Facing[] = [];
  const cat = { x: START.x * TILE - 14, y: START.y * TILE + 16, flip: false };
  const camera = { x: NaN, y: NaN };
  let sparks: Spark[] = [];
  let nextBurst = 0;

  const feet = () => {
    const to = next ?? tile;
    return {
      x: (tile.x + (to.x - tile.x) * progress) * TILE + 8,
      y: (tile.y + (to.y - tile.y) * progress) * TILE + 14,
    };
  };

  const enter = (id: PlaceId) => {
    const p = places.find((place) => place.id === id)!;
    tile = { x: p.door, y: p.y + p.h };
    next = null;
    progress = 0;
    path = [];
    held.length = 0;
    facing = "down";
    onEnter(id);
  };

  const towards = (from: Tile, to: Tile): Facing =>
    to.x > from.x ? "right" : to.x < from.x ? "left" : to.y > from.y ? "down" : "up";

  const meet = (person: Person) => {
    facing = towards(tile, person);
    turned.set(person.id, towards(person, tile));
    path = [];
    held.length = 0;
    toMeet = null;
    onTalk(person);
  };

  const decide = () => {
    const wish = held.at(-1);
    let target: Tile | undefined;
    if (wish) {
      path = [];
      hurry = false;
      facing = wish;
      target = { x: tile.x + step[wish].x, y: tile.y + step[wish].y };
      const person = personAt(target.x, target.y);
      if (person) return meet(person);
    } else {
      target = path.shift();
      if (target) {
        facing = towards(tile, target);
      } else if (toMeet && Math.abs(toMeet.x - tile.x) + Math.abs(toMeet.y - tile.y) === 1) {
        return meet(toMeet);
      }
    }
    if (target && walkable(target.x, target.y)) next = target;
  };

  const advance = (dt: number) => {
    if (!next) decide();
    if (!next) {
      stride = 0;
      return;
    }
    progress += dt * (hurry ? 13 : 7.5);
    stride += dt * 8;
    if (progress < 1) return;
    tile = next;
    next = null;
    const door = doorAt(tile.x, tile.y);
    if (door) return enter(door.id);
    onStep();
    const star = stars.find((s) => s.x === tile.x && s.y === tile.y && !collected.has(s.id));
    if (star) {
      collected.add(star.id);
      held.length = 0;
      onStar(star);
    }
    decide();
    progress = next ? progress - 1 : 0;
  };

  const follow = (dt: number) => {
    const f = feet();
    const dx = f.x - cat.x;
    const dy = f.y - cat.y;
    const gap = Math.hypot(dx, dy);
    if (gap < 20) return false;
    const pull = Math.min(1, dt * 3.4) * ((gap - 18) / gap);
    cat.x += dx * pull;
    cat.y += dy * pull;
    cat.flip = dx < 0;
    return gap > 24;
  };

  const celebrate = (dt: number) => {
    if (lit.size === places.length && !reduced.matches && clock > nextBurst) {
      nextBurst = clock + 0.5 + Math.random() * 0.9;
      const x = camera.x + width * (0.15 + Math.random() * 0.7);
      const y = camera.y + height * (0.12 + Math.random() * 0.4);
      const color = ["#ff6bb5", "#ffd27a", "#b69aff", "#7fe3d0"][Math.floor(Math.random() * 4)];
      for (let i = 0; i < 34; i++) {
        const angle = (i / 34) * Math.PI * 2;
        const speed = 26 + Math.random() * 34;
        sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1.2, color });
      }
    }
    for (const s of sparks) {
      s.life -= dt;
      s.vx *= 1 - dt * 1.4;
      s.vy = s.vy * (1 - dt * 1.4) + 26 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }
    sparks = sparks.filter((s) => s.life > 0);
  };

  const aim = (dt: number) => {
    const f = feet();
    // On the title screen the visitor stands clear of the text: right of it, or above it on phones.
    const wide = width * scale >= 900;
    const ax = playing || !wide ? 0.5 : 0.72;
    const ay = playing || wide ? 0.52 : 0.26;
    const clamp = (v: number, size: number, room: number) =>
      size >= room ? (room - size) / 2 : Math.max(0, Math.min(room - size, v));
    const x = clamp(f.x - width * ax, width, COLS * TILE);
    // The phone title covers the lower half, so the map may run past its edge there.
    const y = playing || wide ? clamp(f.y - height * ay, height, ROWS * TILE) : f.y - height * ay;
    const ease = Number.isNaN(camera.x) || reduced.matches ? 1 : Math.min(1, dt * 6);
    camera.x = ease === 1 ? x : camera.x + (x - camera.x) * ease;
    camera.y = ease === 1 ? y : camera.y + (y - camera.y) * ease;
  };

  const draw = (catMoving: boolean) => {
    const cx = Math.round(camera.x);
    const cy = Math.round(camera.y);
    const time = reduced.matches ? 0 : clock;
    const f = feet();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = day ? "#5ba453" : "#1b1540";
    ctx.fillRect(0, 0, width, height);
    ctx.translate(-cx, -cy);
    ctx.drawImage(art.ground, 0, 0);

    // Light drifting on the pond.
    for (let i = 0; i < 9; i++) {
      const drift = Math.sin(time * 0.8 + i * 1.7) * 4;
      box(ctx, day ? "#d6f1ff" : "#5f93dd", 614 + noise(i, 1) * 80 + drift, 204 + i * 8, 6 + noise(i, 2) * 8, 1);
    }

    const near = (x: number, y: number, margin = 40) =>
      x > cx - margin && x < cx + width + margin && y > cy - margin && y < cy + height + margin * 2;

    // Paint from back to front so the visitor can walk behind treetops.
    const items: { y: number; paint: () => void }[] = [
      { y: f.y, paint: () => drawPerson(ctx, f.x, f.y, facing, next ? 1 + (Math.floor(stride) % 2) : 0, look, collected.size === stars.length) },
      { y: cat.y, paint: () => drawCat(ctx, cat.x, cat.y, cat.flip, catMoving, time) },
      {
        y: (fountain.y + fountain.h) * TILE,
        paint: () => {
          const x = fountain.x * TILE;
          const y = fountain.y * TILE;
          box(ctx, "#120a26", x - 2, y + 6, 36, 26);
          box(ctx, "#b9adcd", x, y + 8, 32, 22);
          box(ctx, "#2f62b0", x + 3, y + 11, 26, 15);
          box(ctx, "#b9adcd", x + 13, y - 2, 6, 20);
          box(ctx, "#d6cbf2", x + 9, y - 2, 14, 4);
          for (let i = 0; i < 10; i++) {
            const t = (time * 1.1 + i / 10) % 1;
            const side = i % 2 ? 1 : -1;
            box(ctx, "#a8d4ff", x + 16 + side * t * 11, y - 3 - Math.sin(t * Math.PI) * 7 + t * 20, 2, 2);
          }
        },
      },
    ];
    for (const p of people) {
      const x = p.x * TILE + 8;
      const y = p.y * TILE + 14;
      if (!near(x, y)) continue;
      items.push({
        y,
        paint: () => {
          drawPerson(ctx, x, y, turned.get(p.id) ?? "down", 0, p.look);
          drawBubble(ctx, x, y - 25 + Math.round(Math.sin(time * 2.5 + p.x)));
        },
      });
    }
    for (const s of stars) {
      const x = s.x * TILE + 8;
      const y = s.y * TILE + 2;
      if (collected.has(s.id) || !near(x, y)) continue;
      items.push({ y: y + 10, paint: () => drawStar(ctx, x, y + Math.round(Math.sin(time * 3 + s.x) * 2)) });
    }
    for (const t of trees) {
      const x = t.x * TILE - 2;
      const y = t.y * TILE - 12;
      if (near(x, y)) items.push({ y: t.y * TILE + 14, paint: () => ctx.drawImage(art.trees[t.kind], x, y) });
    }
    for (const l of lamps) {
      const x = l.x * TILE + 4;
      const y = l.y * TILE - 11;
      if (near(x, y)) items.push({ y: l.y * TILE + 14, paint: () => ctx.drawImage(art.lamp, x, y) });
    }
    for (const p of places) {
      const front = art.fronts.get(p.id)!;
      // Sorted by the row above the door, so someone in the doorway is drawn in front.
      items.push({
        y: (p.y + p.h - 1) * TILE + 2,
        paint: () => ctx.drawImage(lit.has(p.id) ? front.lit : front.dark, p.x * TILE, p.y * TILE),
      });
    }
    items.sort((a, b) => a.y - b.y).forEach((item) => item.paint());

    // Ira's tower sends out its voice; the café steams.
    if (lit.has("ira")) {
      for (let i = 0; i < 3; i++) {
        const t = (time * 0.6 + i / 3) % 1;
        ctx.strokeStyle = `rgb(255 107 181 / ${(1 - t) * 0.8})`;
        ctx.beginPath();
        ctx.arc(568, 68, 6 + t * 30, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    if (lit.has("cafe")) {
      for (let i = 0; i < 4; i++) {
        const t = (time * 0.4 + i / 4) % 1;
        box(ctx, `rgb(240 230 255 / ${(1 - t) * 0.6})`, 458 + i * 3 + Math.sin(t * 7 + i) * 2, 326 - t * 18, 2, 3);
      }
    }

    if (!day) {
      ctx.globalCompositeOperation = "lighter";
      ctx.drawImage(selfGlow, Math.round(f.x) - 52, Math.round(f.y) - 60);
      for (const l of lamps) {
        const x = l.x * TILE + 8;
        const y = l.y * TILE - 7;
        if (near(x, y)) ctx.drawImage(lampGlow, x - 44, y - 38);
      }
      for (const p of places) {
        if (lit.has(p.id)) ctx.drawImage(doorGlow, p.door * TILE + 8 - 80, (p.y + p.h) * TILE - 92);
      }
      for (const s of stars) {
        if (!collected.has(s.id)) ctx.drawImage(lampGlow, s.x * TILE + 8 - 44, s.y * TILE + 6 - 44);
      }
    }
    // Fireflies at night, butterflies by day.
    for (let i = 0; i < 26; i++) {
      const x = noise(i, 7) * COLS * TILE + Math.sin(time * 0.5 + i) * 14;
      const y = noise(i, 8) * ROWS * TILE + Math.cos(time * 0.4 + i * 2) * 10;
      const pulse = 0.35 + Math.sin(time * 2 + i * 1.3) * 0.35;
      if (!near(x, y)) continue;
      if (day) {
        const wing = Math.floor(time * 7 + i) % 2 ? 2 : 1;
        const color = ["#ffffff", "#ff93ca", "#ffe08a"][i % 3];
        box(ctx, color, Math.round(x) - wing, Math.round(y), wing, 2);
        box(ctx, color, Math.round(x) + 1, Math.round(y), wing, 2);
        box(ctx, "#3a2a40", Math.round(x), Math.round(y), 1, 2);
      } else {
        box(ctx, `rgb(255 220 140 / ${pulse})`, Math.round(x), Math.round(y), 2, 2);
      }
    }
    for (const s of sparks) {
      ctx.globalAlpha = Math.min(1, s.life);
      box(ctx, s.color, Math.round(s.x), Math.round(s.y), 2, 2);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";

    for (const p of places) {
      const label = labels.get(p.id);
      if (!label) continue;
      const x = ((p.x + p.w / 2) * TILE - cx) * scale;
      // Pin the name to the top edge while the roof is out of view but the building is not.
      const base = ((p.y + p.h - 2) * TILE - cy) * scale;
      // Near the sides the pinned name drops below the corner buttons.
      const side = Math.min(1, Math.max(0, (150 - x) / 80, (x - width * scale + 330) / 80));
      const y = Math.min(base, Math.max(38 + side * 56, (p.y * TILE - cy) * scale - 6));
      label.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
    }
  };

  const loop = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    clock += dt;
    advance(dt);
    const catMoving = follow(dt);
    aim(dt);
    celebrate(dt);
    draw(catMoving);
    frame = visible ? requestAnimationFrame(loop) : 0;
  };
  const start = () => {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  };

  const resize = new ResizeObserver(() => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    scale = Math.max(w < 700 ? 2 : 3, Math.ceil(w / (COLS * TILE)), Math.ceil(h / (ROWS * TILE)));
    width = Math.ceil(w / scale);
    height = Math.ceil(h / scale);
    canvas.width = width;
    canvas.height = height;
    camera.x = NaN;
    start();
  });
  resize.observe(canvas);

  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
  });
  intersection.observe(canvas);

  const walkTo = (target: Tile, person: Person | null = null) => {
    held.length = 0;
    toMeet = person;
    // Finish the current step first, so the visitor never jumps.
    path = route(next ?? tile, target);
    hurry = path.length > 10;
    if (reduced.matches && path.length) {
      const end = path[path.length - 1];
      path = [];
      next = null;
      progress = 0;
      tile = end;
      const door = doorAt(end.x, end.y);
      if (door) enter(door.id);
    }
  };

  const goTo = (id: PlaceId) => {
    const p = places.find((place) => place.id === id)!;
    walkTo({ x: p.door, y: p.y + p.h - 1 });
  };

  return {
    goTo,
    tap(x, y) {
      const tx = Math.floor((x / scale + camera.x) / TILE);
      const ty = Math.floor((y / scale + camera.y) / TILE);
      const place = placeAt(tx, ty);
      // People are taller than their tile, so their head counts too.
      const person = personAt(tx, ty) ?? personAt(tx, ty + 1);
      if (person) walkTo(person, person);
      else if (place) goTo(place.id);
      else walkTo({ x: tx, y: ty });
    },
    press(direction) {
      if (!held.includes(direction)) held.push(direction);
    },
    release(direction) {
      if (!direction) held.length = 0;
      else if (held.includes(direction)) held.splice(held.indexOf(direction), 1);
    },
    knock() {
      const door = !next && doorAt(tile.x, tile.y - 1);
      if (door) return enter(door.id);
      const person = !next && people.find((p) => Math.abs(p.x - tile.x) + Math.abs(p.y - tile.y) === 1);
      if (person) meet(person);
    },
    setLit(ids) {
      lit = new Set(ids);
    },
    setStars(ids) {
      collected = new Set(ids);
    },
    setLook(value) {
      look = value;
    },
    setDay(value) {
      day = value;
      if (day) dayArt ??= paintAll(true);
      art = (day && dayArt) || nightArt;
    },
    setPlaying(value) {
      playing = value;
    },
    destroy() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
    },
  };
}
