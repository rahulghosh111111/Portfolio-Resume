"use client";

import { useEffect } from "react";
import { FaVolumeMute, FaVolumeUp } from "react-icons/fa";
import { startMusicOnScroll, toggleMusic, useMusic } from "@/lib/music";

export function SoundToggle() {
  const playing = useMusic();

  return (
    <button
      type="button"
      data-music
      onClick={toggleMusic}
      aria-pressed={playing}
      aria-label="Sound and music"
      title={playing ? "Turn sound off" : "Turn sound on"}
      className="btn btn-line w-11 shrink-0 px-0"
    >
      {playing ? <FaVolumeUp aria-hidden /> : <FaVolumeMute aria-hidden />}
    </button>
  );
}

/** The one in the page header, which also starts the music. */
export function MusicButton() {
  useEffect(() => startMusicOnScroll(), []);
  return <SoundToggle />;
}
