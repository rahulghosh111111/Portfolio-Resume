import { profile } from "@/lib/data";
import type { Activity as ActivityData } from "@/lib/github";
import { SnakeGame } from "./games/snake";

const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function Activity({ activity }: { activity: ActivityData }) {
  const most = activity.languages[0]?.count ?? 1;

  return (
    <section aria-labelledby="activity-title" className="border-y border-line/60 bg-panel py-20 sm:py-24">
      <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 id="activity-title" className="section-title">
            {activity.repoCount} public repositories on GitHub
          </h2>
          <p className="mt-5 max-w-[50ch] text-lg text-soft">
            These figures come from GitHub and refresh through the day.
          </p>
          <a href={profile.github} target="_blank" rel="noopener noreferrer" className="btn btn-line mt-7">
            Browse them all
          </a>
        </div>

        <div className="grid min-w-0 gap-10">
          <div>
            <h3 className="text-xl font-bold">Main language, by repository</h3>
            <ul className="mt-4 grid gap-3">
              {activity.languages.map((l) => (
                <li key={l.name} className="grid grid-cols-[6.5rem_1fr_2rem] items-center gap-3">
                  <span>{l.name}</span>
                  <span className="h-2.5 rounded-full bg-iris" style={{ width: `${(l.count / most) * 100}%` }} />
                  <span className="text-right tabular-nums text-soft">{l.count}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xl font-bold">Latest updates</h3>
            <ul className="mt-2">
              {activity.recent.map((r) => (
                <li key={r.name} className="border-b border-line last:border-0">
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-baseline justify-between gap-4 py-3 transition-colors hover:text-hot"
                  >
                    <span className="min-w-0 truncate font-medium">{r.name}</span>
                    <time dateTime={r.pushedAt} className="shrink-0 text-sm tabular-nums text-soft">
                      {date.format(new Date(r.pushedAt))}
                    </time>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="wrap">
        <SnakeGame />
      </div>
    </section>
  );
}
