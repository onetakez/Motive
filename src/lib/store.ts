import AsyncStorage from '@react-native-async-storage/async-storage';
import { QUOTES, getQuote } from '../data/quotes';
import { CATEGORY, LangSetting, resolveLang } from '../i18n';
import { syncLiveActivity } from '../live/activity';
import type { ThemeName } from '../theme';
import { hasPermission, LIMIT, NotificationStyle, replaceSchedule } from './notifications';
import { computeSlots, draw, Entry, settle } from './schedule';

export interface Settings {
  enabled: boolean; interval: number; start: number; end: number; style: NotificationStyle;
  lang: LangSetting; theme: ThemeName; haptics: boolean; island: boolean;
}
export interface State {
  settings: Settings; favorites: string[]; history: Entry[]; plan: Entry[]; bag: string[];
  currentId: string; permitted: boolean; liveOk: boolean;
}

const KEY = 'motive.state.v1';
const ALL = QUOTES.map((q) => q.id);
const DEFAULTS: State = {
  settings: {
    enabled: false, interval: 60, start: 9 * 60, end: 21 * 60, style: 'classic',
    lang: 'system', theme: 'burgundy', haptics: true, island: false,
  },
  favorites: [], history: [], plan: [], bag: [], currentId: 'discipline-1', permitted: false, liveOk: true,
};

let cache: State | null = null;
const listeners = new Set<(s: State) => void>();
export const subscribe = (fn: (s: State) => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};

// All changes run one at a time, so the UI and the background task cannot overwrite each other.
let queue: Promise<unknown> = Promise.resolve();
export function mutate(change: (s: State) => State | Promise<State>): Promise<State> {
  const run = queue.then(async () => {
    if (!cache) {
      const raw = await AsyncStorage.getItem(KEY);
      const saved = raw ? (JSON.parse(raw) as Partial<State>) : {};
      cache = { ...DEFAULTS, ...saved, settings: { ...DEFAULTS.settings, ...saved.settings } };
    }
    cache = await change(cache);
    await AsyncStorage.setItem(KEY, JSON.stringify(cache));
    listeners.forEach((l) => l(cache!));
    return cache;
  });
  queue = run.catch(() => {});
  return run;
}

/** Moves delivered reminders into history. */
function collect(s: State, permitted: boolean): State {
  const now = Date.now();
  const { delivered, bag } = settle(s.plan, s.bag, now);
  const got = permitted ? delivered.filter((e) => getQuote(e.id)) : [];
  return {
    ...s, permitted, bag,
    plan: s.plan.filter((e) => e.at > now),
    history: [...[...got].reverse(), ...s.history].slice(0, 500),
    currentId: got.length ? got[got.length - 1].id : s.currentId,
  };
}

/** Rebuilds the schedule. Call on launch, on return to foreground, after settings change and in background. */
export function sync(foreground: boolean, ask = false) {
  return mutate(async (old) => {
    const permitted = await hasPermission(ask);
    // collect() returns pending quotes to the bag, so the plan is rebuilt in the same order
    let s = collect(old, permitted);
    const { settings } = s;
    const lang = resolveLang(settings.lang);
    let plan: Entry[] = [];
    let bag = s.bag.filter((id) => getQuote(id));
    if (settings.enabled && permitted) {
      const slots = computeSlots(settings, new Date(), LIMIT);
      const next = draw(bag, ALL, slots.length, s.history.map((e) => e.id).reverse());
      plan = slots.map((at, i) => ({ at, id: next.ids[i] }));
      bag = next.bag;
    }
    await replaceSchedule(plan, settings.style, lang);
    const q = getQuote(s.currentId) ?? QUOTES[0];
    const c = CATEGORY[q.category][lang];
    const liveOk = await syncLiveActivity(
      settings.island, { quote: q[lang], short: c.short, category: c.name }, foreground,
    );
    return { ...s, plan, bag, liveOk };
  });
}

export const nextQuote = () =>
  mutate((s) => {
    const { ids, bag } = draw(s.bag, ALL, 1, [s.currentId]);
    return { ...s, currentId: ids[0], bag };
  });
export const showQuote = (id: string) => mutate((s) => (getQuote(id) ? { ...s, currentId: id } : s));
export const toggleFavorite = (id: string) =>
  mutate((s) => ({
    ...s,
    favorites: s.favorites.includes(id) ? s.favorites.filter((f) => f !== id) : [id, ...s.favorites],
  }));
export const setSettings = (patch: Partial<Settings>) =>
  mutate((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
