"use client";

import { useState } from "react";
import { FaGithub, FaLinkedin, FaWhatsapp } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { profile } from "@/lib/data";
import { resetTown, useTown } from "@/lib/town";
import { WordGame } from "./games/word";

const field =
  "mt-2 w-full rounded-lg border border-line bg-deep px-4 py-3 outline-none transition-colors focus:border-hot";

const socials = [
  { label: "LinkedIn", href: profile.linkedin, Icon: FaLinkedin },
  { label: "GitHub", href: profile.github, Icon: FaGithub },
  { label: "WhatsApp", href: profile.whatsapp, Icon: FaWhatsapp },
  { label: "X", href: profile.x, Icon: FaXTwitter },
];

export function Contact() {
  const { complete } = useTown();
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied("yes");
    } catch {
      setCopied("failed");
    }
  };

  const write = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const subject = encodeURIComponent(`${data.get("subject")}`);
    const body = encodeURIComponent(`${data.get("message")}\n\n${data.get("name")}`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  };

  return (
    <>
      <section id="contact" className="border-t border-line/60 bg-panel py-20 sm:py-28">
        <div className="wrap grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div className="min-w-0">
            <h2 className="section-title max-w-[12ch]">Tell me what you&apos;re building.</h2>
            <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-soft">
              A role, a project or a question about my code: email reaches me directly.
            </p>
            <a
              href={`mailto:${profile.email}`}
              className="text-link mt-7 break-all font-display text-xl sm:text-2xl"
            >
              {profile.email}
            </a>
            <div className="mt-4 flex items-center gap-3">
              <button type="button" onClick={copy} className="btn btn-line">
                Copy email
              </button>
              <span aria-live="polite" className="text-soft">
                {copied === "yes" && "Email copied"}
                {copied === "failed" && "Couldn't copy. Select the address above instead."}
              </span>
            </div>
            <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-3">
              {socials.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className="text-link py-1">
                    <Icon aria-hidden /> {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <form onSubmit={write} className="grid content-start gap-5">
            <label>
              Your name
              <input name="name" required autoComplete="name" className={field} />
            </label>
            <label>
              Subject
              <input
                key={String(complete)}
                name="subject"
                required
                defaultValue={complete ? "I walked through your whole town" : ""}
                className={field}
              />
            </label>
            <label>
              Message
              <textarea name="message" required rows={5} maxLength={1500} className={field} />
            </label>
            <div className="flex flex-wrap items-center gap-4">
              <button type="submit" className="btn btn-hot">
                Continue in email
              </button>
              <p className="text-sm text-soft">Opens your email app with this message filled in.</p>
            </div>
          </form>
        </div>
        <div className="wrap">
          <WordGame />
        </div>
      </section>

      <footer className="wrap flex flex-wrap justify-between gap-3 py-8 text-sm text-soft">
        <p>© 2026 Rahul Ghosh, {profile.location}</p>
        <button type="button" onClick={resetTown} className="hover:text-text">
          Restart the town
        </button>
        <a href="#top" className="hover:text-text">
          Back to top
        </a>
      </footer>
    </>
  );
}
