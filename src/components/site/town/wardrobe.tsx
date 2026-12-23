"use client";

import { useEffect, useRef } from "react";
import { hairs, lookStore, skins, styles, tops, type Look } from "@/lib/town";
import { cn } from "@/lib/utils";
import { drawPerson } from "./art";

const names: Record<string, string> = {
  "#f0c39a": "Light", "#c98d62": "Tan", "#a06a45": "Brown", "#6b442e": "Deep brown",
  "#2b1a22": "Black", "#6b3a2f": "Auburn", "#c98a3c": "Blond", "#b9adcd": "Silver",
  "#ff6bb5": "Pink", "#4c9be8": "Blue", "#46b98a": "Green", "#ee6f1f": "Orange", "#f0e6ff": "White",
};

interface SwatchProps {
  legend: string;
  options: string[];
  value: string;
  onPick: (value: string) => void;
}

function Swatches({ legend, options, value, onPick }: SwatchProps) {
  return (
    <fieldset>
      <legend className="mb-2 text-soft">{legend}</legend>
      <div className="flex flex-wrap gap-2.5">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            aria-label={names[o]}
            aria-pressed={o === value}
            onClick={() => onPick(o)}
            style={{ background: o }}
            className={cn("size-11 rounded-lg border-2", o === value ? "border-text ring-2 ring-hot" : "border-transparent")}
          />
        ))}
      </div>
    </fieldset>
  );
}

export function Wardrobe({ open, onClose }: { open: boolean; onClose: () => void }) {
  const look = lookStore.useValue();
  const dialog = useRef<HTMLDialogElement>(null);
  const preview = useRef<HTMLCanvasElement>(null);
  const change = (part: Partial<Look>) => lookStore.set({ ...look, ...part });

  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  useEffect(() => {
    const c = preview.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, 20, 28);
    drawPerson(c, 10, 26, "down", 0, look);
  }, [look]);

  const toggle = (key: "glasses" | "beard", label: string) => (
    <button
      type="button"
      aria-pressed={look[key]}
      onClick={() => change({ [key]: !look[key] })}
      className={cn("btn border", look[key] ? "border-hot bg-raised" : "border-line")}
    >
      {label}
    </button>
  );

  return (
    <dialog
      ref={dialog}
      aria-label="Choose your character"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(40rem,calc(100vw-1.5rem))] rounded-2xl border-2 border-lamp bg-panel text-text backdrop:bg-deep/75"
    >
      <div className="p-5 sm:p-8">
        <h2 className="text-3xl font-bold tracking-tight">Choose your character</h2>
        <div className="mt-6 grid gap-7 sm:grid-cols-[10rem_1fr]">
          <canvas
            ref={preview}
            width={20}
            height={28}
            role="img"
            aria-label="Your character"
            className="mx-auto h-40 w-28 rounded-xl bg-raised p-2 [image-rendering:pixelated] sm:h-56 sm:w-40"
          />
          <div className="grid gap-5">
            <fieldset>
              <legend className="mb-2 text-soft">Style</legend>
              <div className="flex flex-wrap gap-2.5">
                {styles.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={look.style === s.id}
                    onClick={() => change({ style: s.id })}
                    className={cn("btn border px-3.5", look.style === s.id ? "border-hot bg-raised" : "border-line")}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </fieldset>
            <Swatches legend="Hair" options={hairs} value={look.hair} onPick={(hair) => change({ hair })} />
            <Swatches legend="Skin" options={skins} value={look.skin} onPick={(skin) => change({ skin })} />
            <Swatches legend="Clothes" options={tops} value={look.top} onPick={(top) => change({ top })} />
            <div className="flex gap-2.5">
              {toggle("glasses", "Glasses")}
              {toggle("beard", "Beard")}
            </div>
          </div>
        </div>
        <button type="button" onClick={() => dialog.current?.close()} className="btn btn-hot mt-7">
          Start walking
        </button>
      </div>
    </dialog>
  );
}
