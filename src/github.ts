// GitHub section data.
// On a normal host the page fetches live numbers at load time; the snapshot below is the fallback
// (used in sandboxed previews, or if GitHub is unreachable).
export const GITHUB_USER = 'devbiwan';

export interface Day { date: string; count: number; level: number }
export interface GithubData { days: Day[]; total: number; repos: number; asOf: string; live: boolean }

const SNAPSHOT = {
  asOf: '2026-12-04',
  start: '2025-11-30',
  end: '2026-12-04',
  repos: 0,
  // only days with contributions; every other day in the range is 0
  active: [{ date: '2026-04-15', count: 1, level: 1 }, { date: '2026-04-20', count: 2, level: 1 }, { date: '2026-04-21', count: 6, level: 3 }, { date: '2026-04-23', count: 6, level: 3 }, { date: '2026-04-24', count: 3, level: 2 }, { date: '2026-04-28', count: 1, level: 1 }, { date: '2026-04-29', count: 5, level: 2 }, { date: '2026-05-12', count: 4, level: 2 }, { date: '2026-05-14', count: 3, level: 2 }, { date: '2026-05-15', count: 4, level: 2 }, { date: '2026-05-18', count: 6, level: 3 }, { date: '2026-05-19', count: 5, level: 2 }, { date: '2026-05-21', count: 3, level: 2 }, { date: '2026-05-22', count: 3, level: 2 }, { date: '2026-05-25', count: 1, level: 1 }, { date: '2026-05-26', count: 4, level: 2 }, { date: '2026-05-28', count: 2, level: 1 }, { date: '2026-06-01', count: 4, level: 2 }, { date: '2026-06-02', count: 1, level: 1 }, { date: '2026-06-04', count: 3, level: 2 }, { date: '2026-06-10', count: 1, level: 1 }, { date: '2026-06-19', count: 3, level: 2 }, { date: '2026-06-22', count: 4, level: 2 }, { date: '2026-06-25', count: 4, level: 2 }, { date: '2026-06-26', count: 4, level: 2 }, { date: '2026-06-29', count: 4, level: 2 }, { date: '2026-06-30', count: 6, level: 3 }, { date: '2026-07-01', count: 2, level: 1 }, { date: '2026-07-03', count: 6, level: 3 }, { date: '2026-07-06', count: 2, level: 1 }, { date: '2026-07-09', count: 3, level: 2 }, { date: '2026-07-10', count: 6, level: 3 }, { date: '2026-07-13', count: 8, level: 4 }, { date: '2026-07-14', count: 8, level: 4 }, { date: '2026-07-15', count: 8, level: 4 }, { date: '2026-07-17', count: 4, level: 2 }, { date: '2026-07-20', count: 2, level: 1 }, { date: '2026-07-21', count: 5, level: 2 }, { date: '2026-07-22', count: 3, level: 2 }, { date: '2026-07-23', count: 3, level: 2 }, { date: '2026-07-24', count: 1, level: 1 }, { date: '2026-07-27', count: 4, level: 2 }, { date: '2026-07-28', count: 1, level: 1 }, { date: '2026-07-29', count: 1, level: 1 }, { date: '2026-07-30', count: 1, level: 1 }, { date: '2026-08-04', count: 1, level: 1 }, { date: '2026-08-05', count: 1, level: 1 }, { date: '2026-08-12', count: 3, level: 2 }, { date: '2026-08-13', count: 4, level: 2 }, { date: '2026-08-17', count: 4, level: 2 }, { date: '2026-08-18', count: 1, level: 1 }, { date: '2026-08-24', count: 1, level: 1 }, { date: '2026-08-27', count: 1, level: 1 }, { date: '2026-08-31', count: 1, level: 1 }, { date: '2026-09-02', count: 5, level: 2 }, { date: '2026-09-04', count: 2, level: 1 }, { date: '2026-09-08', count: 4, level: 2 }, { date: '2026-09-09', count: 1, level: 1 }, { date: '2026-09-10', count: 1, level: 1 }, { date: '2026-09-14', count: 1, level: 1 }, { date: '2026-09-15', count: 2, level: 1 }, { date: '2026-09-16', count: 12, level: 4 }, { date: '2026-09-17', count: 5, level: 2 }, { date: '2026-09-18', count: 6, level: 3 }, { date: '2026-09-21', count: 1, level: 1 }, { date: '2026-09-22', count: 1, level: 1 }, { date: '2026-09-23', count: 2, level: 1 }, { date: '2026-09-25', count: 8, level: 4 }, { date: '2026-09-28', count: 4, level: 2 }, { date: '2026-09-29', count: 7, level: 3 }, { date: '2026-10-01', count: 4, level: 2 }, { date: '2026-10-02', count: 4, level: 2 }, { date: '2026-10-03', count: 1, level: 1 }, { date: '2026-10-05', count: 6, level: 3 }, { date: '2026-10-06', count: 8, level: 4 }, { date: '2026-10-07', count: 6, level: 3 }, { date: '2026-10-08', count: 6, level: 3 }, { date: '2026-10-11', count: 1, level: 1 }, { date: '2026-10-12', count: 2, level: 1 }, { date: '2026-10-13', count: 2, level: 1 }, { date: '2026-10-15', count: 10, level: 4 }, { date: '2026-10-16', count: 4, level: 2 }, { date: '2026-10-26', count: 3, level: 2 }, { date: '2026-10-30', count: 3, level: 2 }, { date: '2026-11-16', count: 1, level: 1 }, { date: '2026-12-03', count: 8, level: 4 }] as Day[]
};

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export function snapshot(): GithubData {
  const map = new Map(SNAPSHOT.active.map(d => [d.date, d]));
  const days: Day[] = [];
  for (let d = parse(SNAPSHOT.start); d <= parse(SNAPSHOT.end); d.setDate(d.getDate() + 1)) {
    const k = iso(d);
    days.push(map.get(k) ?? { date: k, count: 0, level: 0 });
  }
  return { days, total: SNAPSHOT.active.reduce((n, d) => n + d.count, 0), repos: SNAPSHOT.repos, asOf: SNAPSHOT.asOf, live: false };
}

const withTimeout = (url: string, ms = 5000) => {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  return fetch(url, { signal: c.signal }).finally(() => clearTimeout(t));
};

export async function fetchLive(): Promise<GithubData | null> {
  try {
    const now = new Date();
    const year = now.getFullYear();
    const get = (y: number) =>
      withTimeout(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USER}?y=${y}`)
        .then(r => (r.ok ? r.json() : null))
        .catch(() => null);
    const [prev, cur, user] = await Promise.all([
      get(year - 1),
      get(year),
      withTimeout(`https://api.github.com/users/${GITHUB_USER}`).then(r => (r.ok ? r.json() : null)).catch(() => null)
    ]);
    const all = [...(prev?.contributions ?? []), ...(cur?.contributions ?? [])] as Day[];
    if (!all.length) return null;
    const today = iso(now);
    const from = new Date(now);
    from.setDate(from.getDate() - 364);
    from.setDate(from.getDate() - from.getDay()); // start the grid on a Sunday
    const start = iso(from);
    const days: Day[] = all
      .filter(d => d.date >= start && d.date <= today)
      .sort((x, y) => (x.date < y.date ? -1 : 1))
      .map(d => ({ date: String(d.date), count: Number(d.count) || 0, level: Math.max(0, Math.min(4, Number(d.level) || 0)) }));
    if (!days.length) return null;
    const total = days.reduce((n, d) => n + d.count, 0);
    // never show fewer than the saved snapshot (the service can lag behind GitHub)
    const snap = snapshot();
    if (total < snap.total) return null;
    return { days, total, repos: typeof user?.public_repos === 'number' ? user.public_repos : snap.repos, asOf: today, live: true };
  } catch {
    return null;
  }
}

export function streaks(days: Day[]) {
  let longest = 0, run = 0;
  days.forEach(d => {
    run = d.count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  });
  // current streak may end today or yesterday (today might not have commits yet)
  let i = days.length - 1;
  if (i >= 0 && days[i].count === 0) i--;
  let current = 0;
  while (i >= 0 && days[i].count > 0) {
    current++;
    i--;
  }
  return { current, longest };
}
