"use client";

import { useState } from "react";
import { FaArrowRight } from "react-icons/fa";
import { ask, suggestions } from "@/lib/ask";
import type { Reply } from "@/lib/types";

interface AskPanelProps {
  id: string;
  onNavigate?: () => void;
}

export function AskPanel({ id, onNavigate }: AskPanelProps) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<{ question: string; reply: Reply } | null>(null);

  const submit = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setAnswer({ question: trimmed, reply: ask(trimmed) });
    setQuestion("");
  };

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(question);
        }}
        className="flex items-center gap-2 rounded-xl border border-line bg-deep p-1.5 focus-within:border-hot"
      >
        <label htmlFor={id} className="sr-only">
          Ask about my work, skills or background
        </label>
        <input
          id={id}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          autoComplete="off"
          maxLength={160}
          placeholder="Ask about my work or skills"
          className="min-w-0 flex-1 bg-transparent px-3 py-2 outline-none placeholder:text-soft"
        />
        <button type="submit" className="btn btn-hot" aria-label="Ask">
          <span className="hidden sm:inline">Ask</span> <FaArrowRight aria-hidden />
        </button>
      </form>

      <div className="mt-3 flex flex-wrap gap-2">
        {suggestions.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => submit(s)}
            className="min-h-10 rounded-lg border border-line px-3 text-left text-sm text-soft transition-colors hover:border-iris hover:text-text"
          >
            {s}
          </button>
        ))}
      </div>

      <div aria-live="polite" className="mt-4 min-h-28">
        {answer ? (
          <div>
            <p className="text-sm text-soft">{answer.question}</p>
            <p className="mt-1 max-w-prose text-lg leading-snug">{answer.reply.text}</p>
            {answer.reply.links && (
              <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
                {answer.reply.links.map((l) => (
                  <a
                    key={l.label}
                    href={l.href}
                    onClick={onNavigate}
                    className="text-link text-hot"
                    {...(l.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                  >
                    {l.label}
                  </a>
                ))}
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm text-soft">These are prepared answers, not a live AI. Nothing you type leaves this page.</p>
        )}
      </div>
    </div>
  );
}
