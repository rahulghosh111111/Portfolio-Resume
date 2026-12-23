import type { Project, Role, TimelineItem } from "./types";

export const profile = {
  name: "Rahul Ghosh",
  title: "Full-stack and AI engineer",
  location: "Bhubaneswar, India",
  email: "rahulghosh111111@gmail.com",
  phone: "+91 97490 00371",
  site: "https://portfolio-resume-pearl.vercel.app",
  github: "https://github.com/rahulghosh111111",
  resume: "https://drive.google.com/file/d/1HFRq8aQlgxOBBzjNai-J5ksUxVQlQXfc/view?usp=sharing",
  linkedin: "https://www.linkedin.com/in/rahul-ghosh-b0b660254",
  x: "https://x.com/RahulGhosh9749",
  whatsapp: "https://wa.me/919749000371",
};

export const ira = {
  store: "https://apps.microsoft.com/detail/9PLHHWFZ69MQ",
  repo: "https://github.com/rahulghosh111111/Personal-Assistant-releases",
};

export const roles: { id: Role; label: string }[] = [
  { id: "fullstack", label: "Full-stack" },
  { id: "backend", label: "Java backend" },
  { id: "ai", label: "AI engineering" },
];

// Ordered strongest first. The role filter keeps this order.
export const projects: Project[] = [
  {
    name: "K-Prep",
    summary: "A study and campus app that students use every day.",
    detail:
      "Notes, past papers, an AI study assistant and an SGPA calculator, on the web and Google Play. It has over 1,000 downloads and a 4.4-star rating.",
    roles: ["fullstack"],
    stack: [],
    image: "/projects/k-prep.webp",
    live: "https://www.kprep.in",
  },
  {
    name: "Zensium",
    summary: "A social network with live chat, stories and nested comments.",
    detail:
      "Spring Boot API with JWT sign-in and MongoDB, and a Next.js client that receives messages over STOMP WebSockets.",
    roles: ["fullstack", "backend"],
    stack: ["Java", "Spring Boot", "Next.js", "MongoDB", "WebSockets"],
    image: "/projects/zensium.webp",
    repo: "https://github.com/rahulghosh111111/ZENSIUM",
    live: "https://zensium.vercel.app/login",
  },
  {
    name: "AI Interview Coach",
    summary: "Practise spoken and coding interviews.",
    detail:
      "A practice room with a timer, voice recording and a code editor. Its API stores a résumé in Pinecone, writes questions from it and asks Gemini for feedback.",
    roles: ["ai", "fullstack"],
    stack: ["Next.js", "FastAPI", "Gemini", "Pinecone", "RAG"],
    image: "/projects/interview-coach.webp",
    repo: "https://github.com/rahulghosh111111/ai-interview-coach",
  },
  {
    name: "Amar Gram",
    summary: "A grocery marketplace in English and Bengali.",
    detail:
      "Over 1,000 products, Razorpay checkout, seller onboarding and payouts, and an Android and iOS app on the same backend.",
    roles: ["fullstack"],
    stack: ["TypeScript", "Next.js", "Express", "PostgreSQL", "React Native", "Razorpay"],
    image: "/projects/amar-gram.webp",
    repo: "https://github.com/rahulghosh111111/Amar-Gram",
  },
  {
    name: "Kareer-Grow",
    summary: "A job portal for candidates and recruiters.",
    detail:
      "Candidates build profiles and apply; recruiters post jobs and search talent. Accounts are verified with one-time codes by email.",
    roles: ["backend", "fullstack"],
    stack: ["Java", "Spring Boot", "React", "TypeScript", "MongoDB"],
    image: "/projects/kareer-grow.webp",
    repo: "https://github.com/rahulghosh111111/Kareer-Grow",
  },
  {
    name: "Code Engine",
    summary: "A code editor and runner in the browser.",
    detail:
      "A Monaco editor with a file explorer and terminal. Press run and the API executes your JavaScript and returns the output.",
    roles: ["fullstack"],
    stack: ["TypeScript", "Next.js", "Node.js", "Express", "WebSockets"],
    image: "/projects/code-engine.webp",
    repo: "https://github.com/rahulghosh111111/Code-Engine",
  },
  {
    name: "MILTON",
    summary: "A desktop agent that can see and use your screen.",
    detail:
      "It reads what's on screen, replies in English, Hindi or Bengali, and asks for confirmation before it acts.",
    roles: ["ai"],
    stack: ["Python", "Claude API", "UI Automation", "OCR"],
    flow: ["Read the screen", "Plan the next step", "Ask before acting", "Click or type"],
    repo: "https://github.com/rahulghosh111111/MILTON---An-Expert",
  },
  {
    name: "Ragoon AI",
    summary: "A chat app for Gemini with a fast, quiet interface.",
    detail:
      "Model calls stay on the server, so the API key never reaches the browser.",
    roles: ["ai"],
    stack: ["Next.js", "TypeScript", "Gemini"],
    image: "/projects/ragoon-ai.webp",
    repo: "https://github.com/rahulghosh111111/Ragoon-Ai",
    live: "https://ragoon-ai.vercel.app",
  },
  {
    name: "Code-Colab",
    summary: "A shared code editor for pair programming.",
    detail:
      "Everyone in a room edits the same file and sees changes as they are typed, synced through Socket.IO.",
    roles: ["fullstack"],
    stack: ["React", "Socket.IO", "Express"],
    image: "/projects/code-colab.webp",
    repo: "https://github.com/rahulghosh111111/Code-Colab",
    live: "https://code-colab-1-sgrv.onrender.com",
    note: "Built with a teammate. The free server can take 30 seconds to wake.",
  },
  {
    name: "UniEvents",
    summary: "Campus event tickets, sold and scanned in one place.",
    detail:
      "Organisers follow ticket sales on a dashboard and check students in by scanning their tickets with a camera.",
    roles: ["fullstack"],
    stack: ["TypeScript", "Next.js"],
    image: "/projects/unievents.webp",
    repo: "https://github.com/rahulghosh111111/UniEvents",
    live: "https://uni-events-sigma.vercel.app",
  },
];

export const skills: { group: string; items: string[] }[] = [
  { group: "Backend", items: ["Java", "Spring Boot", "Node.js", "Express", "FastAPI", "Flask"] },
  { group: "Frontend", items: ["TypeScript", "React", "Next.js", "React Native", "Tailwind CSS"] },
  { group: "AI", items: ["Python", "Gemini API", "Claude API", "Whisper", "Ollama", "Pinecone", "MCP"] },
  { group: "Data and delivery", items: ["MySQL", "MongoDB", "PostgreSQL", "Docker", "Nginx", "Git"] },
];

export const testimonials = [
  {
    name: "Sudeep Kumar Manna",
    comment: "Always reliable during projects, easy to work with, and quick to figure things out.",
    image: "https://res.cloudinary.com/due7g7gky/image/upload/v1746691106/zrhu8rz6yon3anjxg1bj.jpg",
  },
  {
    name: "Soumyadeep Maity",
    comment: "Good at solving issues calmly, open to suggestions, and made team work smoother.",
    image: "https://res.cloudinary.com/due7g7gky/image/upload/v1746691106/m5wi7jtsnkne0mczvkzt.jpg",
  },
  {
    name: "Indulekha Dash",
    comment: "Balanced independent work with team coordination, and remained open to new ideas.",
    image: "https://res.cloudinary.com/due7g7gky/image/upload/v1746683841/czidg3rhczsyvahcoldu.jpg",
  },
  {
    name: "Gaurav Thakur",
    comment: "Focused during tasks, and always ready to discuss ideas without rushing things.",
    image: "https://res.cloudinary.com/dgzfetdxv/image/upload/f_auto,q_auto/p0ovkwavrtyegkk7l2ys",
  },
];

export const educationItems: TimelineItem[] = [
  {
    id: 'edu-1',
    title: "B.Tech in Computer Science and Engineering",
    place: "KIIT University, Bhubaneswar",
    year: "2022 - 2026",
  },
  {
    id: 'edu-2',
    title: "Class XII, Science (WBCHSE)",
    place: "Taldangra Fulmati High School, West Bengal",
    year: "2022",
  }
];

export const experienceItems: TimelineItem[] = [
  {
    id: 'exp-1',
    title: "Developer",
    place: "K-Prep",
    year: "2025 - present",
    description: "I build and maintain a study and campus app on the web and Google Play, with over 1,000 downloads and a 4.4-star rating. It includes notes, past papers, an AI study assistant and an SGPA calculator.",
    link: "https://kprep.in"
  },
  {
    id: 'exp-2',
    title: "Full-stack Developer",
    place: "Coding Ninjas KIIT Chapter",
    year: "Feb 2023 - present",
    description: "I built the frontend of the chapter's official website in React and Tailwind CSS. Promoted from web developer in September 2023, I also handled deployments and code reviews.",
    link: "https://www.cnkiit.in"
  }
];

export const certificationItems: TimelineItem[] = [
  {
    id: 'cert-1',
    title: "API Security on Google Cloud's Apigee API Platform",
    place: "Coursera, Google Cloud",
    year: "Feb 2026 - Mar 2026",
    link: "https://drive.google.com/file/d/1XsQKxKl8RE74hrLZU37BbBhbLGdaepJ2/view?usp=drive_link"
  },
  {
    id: 'cert-2',
    title: "Software Engineering",
    place: "Coursera, IBM",
    year: "Feb 2026 - Mar 2026",
  },
  {
    id: 'cert-3',
    title: "Java Full Stack Developer",
    place: "Great Learning",
    year: "June 2025 - Aug 2025",
    link: "https://drive.google.com/file/d/1C8RZpqg4RO2Onj_onb2hk5k2O-biLk-1/view?usp=sharing"
  },
  {
    id: 'cert-4',
    title: "Health Systems Policy and Research",
    place: "Coursera, Imperial College London",
    year: "Feb 2025 - Mar 2025",
    link: "https://drive.google.com/file/d/119cZ6rsgwz_UxgDS9EJIfnXrDhqkMhpG/view?usp=drive_link"
  },
  {
    id: 'cert-5',
    title: "Introduction to Health Systems",
    place: "Coursera, Imperial College London",
    year: "Feb 2025 - Mar 2025",
    link: "https://drive.google.com/file/d/1jaxFZ-Q1PjqNrfZmeguTNwpq5F5aO8XO/view?usp=drive_link"
  },
  {
    id: 'cert-6',
    title: "Data Structures and Algorithms",
    place: "Excelr",
    year: "Feb 2024 - Mar 2024",
    link: "https://drive.google.com/file/d/1Xlrrwx9B_Xun7sjRqEY6r_6-Wh5ukKNB/view?usp=sharing"
  },
  {
    id: 'cert-7',
    title: "DSA and System Design",
    place: "PW Skills",
    year: "Oct 2023 - Dec 2024",
    link: "https://github.com/rahulghosh111111/Coding-round-Questions-for-placement"
  }
];
