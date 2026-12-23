import { createStore } from "./store";

export const games = [
  { id: "guard", title: "Voice guard", about: "Decide what Ira should do" },
  { id: "pairs", title: "Project pairs", about: "Match screenshots to names" },
  { id: "stack", title: "Full stack", about: "Build a tower of tools" },
  { id: "snake", title: "Commit snake", about: "Eat commits, avoid yourself" },
  { id: "run", title: "Career run", about: "Jump bugs through the years" },
  { id: "word", title: "Last word", about: "Guess the five-letter word" },
] as const;

export type GameId = (typeof games)[number]["id"];

const bests = createStore<Partial<Record<GameId, number>>>("rahul-arcade-bests", {}, (saved) => {
  const record = (saved ?? {}) as Record<string, unknown>;
  return Object.fromEntries(games.flatMap((g) => (typeof record[g.id] === "number" ? [[g.id, record[g.id]]] : [])));
});

export const useBest = (id: GameId) => bests.useValue()[id];

/** Keeps the score if it beats the old one. Some games count moves, where lower is better. */
export function saveScore(id: GameId, score: number, lowerWins = false) {
  const old = bests.get()[id];
  if (old === undefined || (lowerWins ? score < old : score > old)) bests.set({ ...bests.get(), [id]: score });
}

export function shuffle<T>(items: readonly T[]) {
  const deck = [...items];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
