import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist_Mono, Instrument_Sans, Jersey_10 } from "next/font/google";
import { profile } from "@/lib/data";
import "./globals.css";

const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

const jersey = Jersey_10({ variable: "--font-jersey", weight: "400", subsets: ["latin"] });

const title = "Rahul Ghosh, full-stack and AI engineer";
const description =
  "Full-stack and AI engineer working in Java, Spring Boot, Node.js and Next.js. Maker of Ira, a private voice assistant for Windows.";

export const metadata: Metadata = {
  metadataBase: new URL(profile.site),
  title: { default: title, template: "%s | Rahul Ghosh" },
  description,
  alternates: { canonical: "./" },
  openGraph: { title, description, url: "/", siteName: "Rahul Ghosh", type: "website" },
  twitter: { card: "summary_large_image", title, description },
  icons: { icon: "/Logo.png" },
};

export const viewport: Viewport = { themeColor: "#0a0613", colorScheme: "dark" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${bricolage.variable} ${instrument.variable} ${geistMono.variable} ${jersey.variable}`}
    >
      <body className="antialiased">{children}</body>
    </html>
  );
}
