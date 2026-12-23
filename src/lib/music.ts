import { useSyncExternalStore } from "react";
import type { GameId } from "./games";
import { createSound, type Cue, type Sound, type Track } from "./sound";
import { createStore } from "./store";

/** One player for the whole page. A visitor who mutes it stays muted on later visits. */
const wanted = createStore("rahul-music", true, (saved) => saved !== false);
const listeners = new Set<() => void>();
let sound: Sound | null = null;
let track: Track = "page";

const update = () => {
  if (wanted.get() && !document.hidden) sound?.play();
  else sound?.pause();
};

const start = () => {
  sound ??= createSound(() => listeners.forEach((notify) => notify()));
  sound.setTrack(track);
  update();
};

const isPlaying = () => sound?.running() ?? false;

export const effects = {
  step: () => sound?.step(),
  door: () => sound?.door(),
  star: () => sound?.star(),
  talk: () => sound?.talk(),
  cue: (name: Cue, step?: number) => sound?.cue(name, step),
};

/** Plays a game's own tune until `leaveGame`. Stays silent if the visitor muted the page. */
export function enterGame(id: GameId) {
  track = id;
  if (wanted.get()) start();
  else sound?.setTrack(track);
}

export function leaveGame(id: GameId) {
  // Another game may have taken over already.
  if (track !== id) return;
  track = "page";
  sound?.setTrack(track);
}

export function toggleMusic() {
  wanted.set(!isPlaying());
  start();
}

export function useMusic() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    isPlaying,
    () => false,
  );
}

/**
 * Starts the music on the first scroll. Browsers stay silent until the visitor has
 * clicked, tapped or pressed a key, so after a scroll each of those tries again.
 */
export function startMusicOnScroll() {
  let scrolled = false;
  const onScroll = () => {
    if (scrolled || !wanted.get()) return;
    scrolled = true;
    start();
  };
  const onGesture = (e: Event) => {
    // The sound button decides for itself.
    if (e.target instanceof Element && e.target.closest("[data-music]")) return;
    if (scrolled && wanted.get() && !isPlaying()) start();
  };
  const onVisibility = () => update();
  const gestures = ["pointerup", "click", "keydown"] as const;

  window.addEventListener("scroll", onScroll, { passive: true });
  gestures.forEach((name) => window.addEventListener(name, onGesture, true));
  document.addEventListener("visibilitychange", onVisibility);
  return () => {
    window.removeEventListener("scroll", onScroll);
    gestures.forEach((name) => window.removeEventListener(name, onGesture, true));
    document.removeEventListener("visibilitychange", onVisibility);
    sound?.destroy();
    sound = null;
  };
}
