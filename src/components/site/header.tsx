"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FaBars, FaTimes } from "react-icons/fa";
import { profile } from "@/lib/data";
import { AskPanel } from "./ask-panel";
import { MusicButton } from "./music-button";

const links = [
  { href: "#ira", label: "Ira" },
  { href: "#work", label: "Work" },
  { href: "#background", label: "Background" },
  { href: "#contact", label: "Contact" },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  const openAsk = useCallback(() => {
    dialog.current?.showModal();
    dialog.current?.querySelector("input")?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else openAsk();
      }
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openAsk]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line/60 bg-deep/90 backdrop-blur-md">
      <div className="wrap flex h-16 items-center justify-between gap-2 sm:gap-4">
        <a href="#top" className="font-display text-xl font-bold leading-tight tracking-tight">
          Rahul Ghosh
        </a>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="rounded-lg px-3 py-2 text-soft transition-colors hover:text-text">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openAsk}
            className="btn btn-line hidden sm:inline-flex"
            aria-keyshortcuts="Control+K Meta+K"
          >
            Ask <kbd className="font-mono text-xs font-normal text-soft">Ctrl K</kbd>
          </button>
          <MusicButton />
          <a href={profile.resume} target="_blank" rel="noopener noreferrer" className="btn btn-hot max-sm:px-3">
            Résumé
          </a>
          <button
            type="button"
            className="btn btn-line w-11 px-0 md:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-menu" aria-label="Mobile" className="wrap border-t border-line/60 py-3 md:hidden">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="block py-3 text-lg">
              {l.label}
            </a>
          ))}
        </nav>
      )}

      <dialog
        ref={dialog}
        aria-label="Ask this portfolio"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="m-auto w-[min(40rem,calc(100vw-2rem))] rounded-2xl border border-line bg-panel p-5 text-text backdrop:bg-deep/80 sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight">Ask this portfolio</h2>
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
            className="btn btn-line w-11 px-0"
          >
            <FaTimes />
          </button>
        </div>
        <AskPanel id="dialog-ask" onNavigate={() => dialog.current?.close()} />
      </dialog>
    </header>
  );
}
