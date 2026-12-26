// Pure logic (no native imports) so it can be tested in CI.
export interface Window { interval: number; start: number; end: number } // minutes; start/end = minutes after midnight
export interface Entry { id: string; at: number }

/** Upcoming reminder times in the phone's current time zone. end <= start means the window crosses midnight. */
export function computeSlots({ interval, start, end }: Window, now: Date, limit: number): number[] {
  const last = end > start ? end : end === start ? start + 1440 - interval : end + 1440;
  const out = new Set<number>();
  for (let day = -1; out.size < limit + 48 && day < 400; day++) {
    for (let m = start; m <= last; m += interval) {
      const t = new Date(now.getFullYear(), now.getMonth(), now.getDate() + day, 0, m).getTime();
      if (t > now.getTime() + 5000) out.add(t);
    }
  }
  return [...out].sort((a, b) => a - b).slice(0, limit);
}

export function shuffle<T>(items: T[], random = Math.random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Shuffle bag: every quote is used once before any repeats. */
export function draw(bag: string[], all: string[], count: number, recent: string[] = []) {
  let rest = [...bag];
  const ids: string[] = [];
  while (ids.length < count) {
    if (rest.length === 0) {
      const tail = new Set([...recent, ...ids].slice(-20));
      const fresh = shuffle(all);
      rest = [...fresh.filter((i) => !tail.has(i)), ...fresh.filter((i) => tail.has(i))];
    }
    ids.push(rest.shift()!);
  }
  return { ids, bag: rest };
}

/** Splits a plan into delivered and pending; pending quotes go back to the front of the bag. */
export function settle(plan: Entry[], bag: string[], now: number) {
  const delivered = plan.filter((e) => e.at <= now);
  const pending = plan.filter((e) => e.at > now).map((e) => e.id);
  return { delivered, bag: [...pending, ...bag.filter((id) => !pending.includes(id))] };
}
