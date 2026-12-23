import { ira, profile, projects } from "./data";
import type { Reply } from "./types";

export const suggestions = [
  "What's your best work?",
  "Do you know Spring Boot?",
  "Have you built with AI?",
  "How do I reach you?",
];

const link = (name: string) => {
  const p = projects.find((x) => x.name === name);
  return { label: name, href: p?.live ?? p?.repo ?? profile.github };
};

// First match wins, so specific topics come before general ones.
const topics: { match: RegExp; reply: Reply }[] = [
  {
    match: /\b(contact|reach|email|mail|phone|call|hire|hiring|interview you|whatsapp|linkedin)\b/i,
    reply: {
      text: `Email is best: ${profile.email}. I'm on LinkedIn and WhatsApp too.`,
      links: [
        { label: "Write to me", href: "#contact" },
        { label: "LinkedIn", href: profile.linkedin },
      ],
    },
  },
  {
    match: /\b(resume|résumé|cv)\b/i,
    reply: {
      text: "Here it is, a one-page PDF.",
      links: [{ label: "Open résumé", href: profile.resume }],
    },
  },
  {
    match: /\b(java|spring|backend|back-end|api|mongo|mongodb|database|sql|mysql)\b/i,
    reply: {
      text: "Yes. Java and Spring Boot are my main backend tools. Zensium uses them for sign-in, feeds and live chat, and Kareer-Grow for a full job portal.",
      links: [link("Zensium"), link("Kareer-Grow")],
    },
  },
  {
    match: /\b(ai|ml|llm|rag|gemini|claude|voice|python|ira|assistant|machine learning)\b/i,
    reply: {
      text: "Yes. Ira is a voice assistant that runs on your own PC and is on the Microsoft Store. MILTON is a desktop agent that reads the screen and asks before it acts.",
      links: [{ label: "Ira on the Store", href: ira.store }, link("MILTON")],
    },
  },
  {
    match: /\b(react|next|nextjs|next\.js|frontend|front-end|typescript|javascript|tailwind|ui)\b/i,
    reply: {
      text: "Yes, most of my web work is React, Next.js and TypeScript, this site included. Zensium and Amar Gram are the largest.",
      links: [link("Zensium"), link("Amar Gram")],
    },
  },
  {
    match: /\b(study|studied|education|college|university|degree|kiit|graduate|graduated)\b/i,
    reply: {
      text: "B.Tech in Computer Science at KIIT University, 2022 to 2026.",
      links: [{ label: "Education", href: "#background" }],
    },
  },
  {
    match: /\b(experience|job|jobs|worked|intern|internship|team)\b/i,
    reply: {
      text: "I build K-Prep, a study and campus app on the web and Google Play. I'm also a full-stack developer with the Coding Ninjas KIIT chapter.",
      links: [{ label: "Experience", href: "#background" }],
    },
  },
  {
    match: /\b(where|based|location|city|country|relocate|remote)\b/i,
    reply: {
      text: `I'm in ${profile.location}. Ask me about remote work or relocation by email.`,
      links: [{ label: "Write to me", href: "#contact" }],
    },
  },
  {
    match: /\b(best|top|work|project|projects|built|build|portfolio|show)\b/i,
    reply: {
      text: "Start with Ira, a private voice assistant for Windows. Then K-Prep, a study app with over 1,000 downloads, and Zensium, a social network in Spring Boot and Next.js.",
      links: [{ label: "See Ira", href: "#ira" }, { label: "All work", href: "#work" }],
    },
  },
  {
    match: /\b(hi|hello|hey|namaste|who)\b/i,
    reply: {
      text: "Hello! I'm Rahul, a full-stack and AI engineer. Ask about my projects, skills or background.",
    },
  },
];

export function ask(question: string): Reply {
  return (
    topics.find((t) => t.match.test(question))?.reply ?? {
      text: "I don't have an answer for that one here. Send it to me and I'll reply myself.",
      links: [{ label: "Write to me", href: "#contact" }],
    }
  );
}
