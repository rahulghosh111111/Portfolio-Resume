import type { GameId } from "@/lib/games";

type Pixel = [color: string, x: number, y: number, w: number, h: number];

const pink = "#ff6bb5", iris = "#b69aff", lamp = "#ffd27a", mint = "#5ff0b0", sky = "#8fd3f7", dark = "#0a0613", white = "#f5f0fb";

/** Pixel pictures on a 32 by 24 grid. The second list moves when the banner is hovered. */
const pictures: Record<GameId, { ground: string; still: Pixel[]; moving: Pixel[] }> = {
  guard: {
    ground: "#2a1036",
    still: [[pink, 10, 4, 12, 2], [pink, 9, 6, 14, 8], [pink, 11, 14, 10, 3], [pink, 13, 17, 6, 3], [pink, 15, 20, 2, 1]],
    moving: [[dark, 11, 9, 1, 3], [dark, 13, 7, 1, 7], [dark, 15, 8, 1, 5], [dark, 17, 6, 1, 9], [dark, 19, 9, 1, 3]],
  },
  pairs: {
    ground: "#20183f",
    still: [["#3b2a58", 4, 5, 11, 14], [iris, 5, 6, 9, 12], [dark, 8, 9, 3, 1], [dark, 10, 10, 1, 2], [dark, 9, 12, 1, 1], [dark, 9, 14, 1, 1]],
    moving: [["#3b2a58", 17, 5, 11, 14], [mint, 18, 6, 9, 12], [dark, 20, 12, 1, 1], [dark, 21, 13, 1, 1], [dark, 22, 12, 1, 1], [dark, 23, 11, 1, 1], [dark, 24, 10, 1, 1]],
  },
  stack: {
    ground: "#2b1f2c",
    still: [["#3b2a58", 7, 20, 18, 4], [pink, 7, 16, 18, 4], [iris, 9, 12, 15, 4], [mint, 9, 8, 13, 4]],
    moving: [[lamp, 12, 2, 13, 4]],
  },
  snake: {
    ground: "#0f2a26",
    still: [["#1f7a57", 2, 3, 3, 3], ["#1f7a57", 14, 19, 3, 3], [mint, 26, 7, 3, 3]],
    moving: [[pink, 4, 15, 3, 3], [pink, 7, 15, 3, 3], [pink, 10, 15, 3, 3], [pink, 10, 11, 3, 4], [pink, 10, 7, 3, 4], [pink, 13, 7, 6, 3], ["#ffc4e1", 19, 6, 5, 5], [dark, 22, 7, 1, 1], [dark, 22, 9, 1, 1]],
  },
  run: {
    ground: sky,
    still: [[white, 3, 3, 7, 2], [white, 21, 5, 8, 2], ["#7ba8d6", 1, 12, 6, 8], ["#7ba8d6", 24, 10, 7, 10], ["#7cc26a", 0, 20, 32, 1], ["#b98a58", 0, 21, 32, 3], ["#e23a4e", 20, 17, 5, 3], [dark, 22, 17, 1, 3]],
    moving: [["#ee6f1f", 11, 5, 6, 2], ["#f0c39a", 12, 7, 4, 3], ["#ee6f1f", 11, 10, 6, 4], ["#1f2f5c", 11, 14, 2, 2], ["#1f2f5c", 15, 14, 2, 2]],
  },
  word: {
    ground: "#33203a",
    still: [[mint, 2, 8, 6, 7], [lamp, 9, 8, 6, 7], ["#59427f", 16, 8, 6, 7], [dark, 4, 10, 1, 3], [dark, 6, 10, 1, 3], [dark, 5, 11, 1, 1], [dark, 12, 10, 1, 3], [dark, 18, 10, 3, 1], [dark, 18, 12, 2, 1]],
    moving: [["#ff9d6b", 23, 8, 6, 7], [dark, 26, 10, 1, 2], [dark, 26, 13, 1, 1]],
  },
};

export function Emblem({ id }: { id: GameId }) {
  const { ground, still, moving } = pictures[id];
  const draw = ([color, x, y, w, h]: Pixel, i: number) => <rect key={i} x={x} y={y} width={w} height={h} fill={color} />;
  return (
    <svg viewBox="0 0 32 24" shapeRendering="crispEdges" aria-hidden className="h-full w-full">
      <rect width="32" height="24" fill={ground} />
      {still.map(draw)}
      <g className="emblem-moving">{moving.map(draw)}</g>
    </svg>
  );
}
