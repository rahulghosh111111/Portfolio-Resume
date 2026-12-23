import { profile } from "./data";

interface Repo {
  name: string;
  html_url: string;
  language: string | null;
  fork: boolean;
  pushed_at: string;
}

export interface Activity {
  repoCount: number;
  languages: { name: string; count: number }[];
  recent: { name: string; url: string; language: string | null; pushedAt: string }[];
}

const username = "rahulghosh111111";

/** Public GitHub activity, refreshed every six hours. Null if GitHub can't be reached. */
export async function getActivity(): Promise<Activity | null> {
  try {
    const res = await fetch(
      `https://api.github.com/users/${username}/repos?per_page=100&sort=pushed`,
      { next: { revalidate: 21600 }, headers: { Accept: "application/vnd.github+json" } },
    );
    if (!res.ok) return null;
    const own = ((await res.json()) as Repo[]).filter((r) => !r.fork && r.name !== username);

    const counts = new Map<string, number>();
    for (const { language } of own) {
      if (language) counts.set(language, (counts.get(language) ?? 0) + 1);
    }

    return {
      repoCount: own.length,
      languages: [...counts]
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5),
      recent: own.slice(0, 5).map((r) => ({
        name: r.name,
        url: r.html_url ?? profile.github,
        language: r.language,
        pushedAt: r.pushed_at,
      })),
    };
  } catch {
    return null;
  }
}
