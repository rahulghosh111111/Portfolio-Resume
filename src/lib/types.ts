export interface TimelineItem {
  id: string;
  title: string;
  place: string;
  year: string;
  description?: string;
  link?: string;
}

export type Role = "fullstack" | "backend" | "ai";

export interface Project {
  name: string;
  summary: string;
  detail: string;
  roles: Role[];
  stack: string[];
  image?: string;
  /** How it works, step by step. Shown when there is no screenshot. */
  flow?: string[];
  repo?: string;
  live?: string;
  note?: string;
}

export interface Reply {
  text: string;
  links?: { label: string; href: string }[];
}
