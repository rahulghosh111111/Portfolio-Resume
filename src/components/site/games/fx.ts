/** Particles, floating words and screen shake, shared by the canvas games. */

export const mix = (a: string, b: string, t: number) => {
  const part = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const k = Math.min(1, Math.max(0, t));
  return `#${[0, 1, 2].map((i) => Math.round(part(a, i) + (part(b, i) - part(a, i)) * k).toString(16).padStart(2, "0")).join("")}`;
};

export const prefersCalm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

interface Bit {
  x: number; y: number; vx: number; vy: number; life: number; size: number; color: string;
}
interface Word {
  x: number; y: number; life: number; text: string; color: string;
}

export function createFx(gravity = 500, grain = 1) {
  const calm = prefersCalm();
  let bits: Bit[] = [];
  let words: Word[] = [];
  let shaking = 0;

  return {
    burst(x: number, y: number, color: string, count = 16, force = 180) {
      if (calm) return;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = force * (0.3 + Math.random() * 0.7);
        bits.push({
          x, y, color,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - force * 0.4,
          life: 0.4 + Math.random() * 0.5,
          size: (2 + Math.random() * 4) * grain,
        });
      }
      bits = bits.slice(-240);
    },
    say(x: number, y: number, text: string, color: string) {
      words.push({ x, y, text, color, life: 1 });
    },
    shake(amount: number) {
      if (!calm) shaking = Math.max(shaking, amount);
    },
    /** Call before drawing the scene, inside save and restore. */
    move(c: CanvasRenderingContext2D, dt: number) {
      if (shaking > 0.3) c.translate((Math.random() - 0.5) * shaking, (Math.random() - 0.5) * shaking);
      shaking *= Math.max(0, 1 - dt * 9);
    },
    draw(c: CanvasRenderingContext2D, dt: number, font: string, size = 26) {
      for (const b of bits) {
        b.life -= dt;
        b.vy += gravity * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        c.globalAlpha = Math.max(0, Math.min(1, b.life * 2.5));
        c.fillStyle = b.color;
        c.fillRect(b.x - b.size / 2, b.y - b.size / 2, b.size, b.size);
      }
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = `${size}px ${font}`;
      for (const w of words) {
        w.life -= dt * 1.1;
        w.y -= size * 1.6 * dt;
        c.globalAlpha = Math.max(0, Math.min(1, w.life * 2));
        c.lineWidth = size / 5;
        c.lineJoin = "round";
        c.strokeStyle = "#0a0613";
        c.strokeText(w.text, w.x, w.y);
        c.fillStyle = w.color;
        c.fillText(w.text, w.x, w.y);
      }
      c.globalAlpha = 1;
      c.textAlign = "start";
      bits = bits.filter((b) => b.life > 0);
      words = words.filter((w) => w.life > 0);
    },
  };
}
