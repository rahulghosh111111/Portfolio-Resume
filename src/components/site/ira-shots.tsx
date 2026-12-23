"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

const shots = [
  {
    label: "Commands",
    src: "/ira/commands.webp",
    alt: "Ira opens Notepad, turns the volume down with an Undo link, and sets a 6 PM reminder",
  },
  {
    label: "Hindi and Bengali",
    src: "/ira/languages.webp",
    alt: "Ira follows commands typed in Hindi and Bengali, and replies in the same language",
  },
  {
    label: "Chat",
    src: "/ira/chat.webp",
    alt: "Ira answers a question about learning Bengali faster, marked as AI-generated",
  },
];

/** Real screenshots of the app, one at a time. */
export function IraShots({ className }: { className?: string }) {
  const [shown, setShown] = useState(0);

  return (
    <div className={className}>
      <div className="grid overflow-hidden rounded-2xl border border-line shadow-[0_2rem_6rem_-1.5rem_rgb(120_60_230/0.6)]">
        {shots.map((s, i) => (
          <Image
            key={s.src}
            src={s.src}
            alt={i === shown ? s.alt : ""}
            aria-hidden={i !== shown}
            width={690}
            height={622}
            sizes="(min-width: 64rem) 36rem, 92vw"
            className={cn(
              "col-start-1 row-start-1 h-auto w-full transition-opacity duration-300",
              i !== shown && "opacity-0",
            )}
          />
        ))}
      </div>
      <div role="group" aria-label="Ira screenshots" className="mt-4 flex flex-wrap justify-center gap-2">
        {shots.map((s, i) => (
          <button
            key={s.src}
            type="button"
            aria-pressed={i === shown}
            onClick={() => setShown(i)}
            className={cn(
              "min-h-11 rounded-lg border px-4 transition-colors",
              i === shown ? "border-iris bg-raised" : "border-line text-soft hover:border-iris hover:text-text",
            )}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}
