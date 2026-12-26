import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { getQuote } from '../data/quotes';
import { CATEGORY, Lang, STRINGS } from '../i18n';
import type { Entry } from './schedule';

export type NotificationStyle = 'classic' | 'category' | 'silent';
// iOS keeps at most 64 pending local notifications per app.
export const LIMIT = Platform.OS === 'ios' ? 60 : 100;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false,
  }),
});

async function channels() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync('motive', {
    name: 'MOTIVE', importance: Notifications.AndroidImportance.HIGH, lightColor: '#641C32',
  });
  await Notifications.setNotificationChannelAsync('motive-silent', {
    name: 'MOTIVE (silent)', importance: Notifications.AndroidImportance.LOW, sound: null,
  });
}

export async function hasPermission(ask = false): Promise<boolean> {
  await channels(); // Android 13+ needs a channel before the prompt appears
  let p = await Notifications.getPermissionsAsync();
  if (!p.granted && ask && p.canAskAgain) p = await Notifications.requestPermissionsAsync();
  return p.granted || p.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
}

function content(id: string, style: NotificationStyle, lang: Lang, last: boolean) {
  const q = getQuote(id)!;
  const title = last ? STRINGS[lang].refresh : style === 'category' ? CATEGORY[q.category][lang].name : 'MOTIVE';
  return { title, body: q[lang], data: { quoteId: id }, sound: style !== 'silent' };
}

const channelId = (style: NotificationStyle) => (style === 'silent' ? 'motive-silent' : 'motive');

/** Only touches what changed, so returning to the app stays fast. */
export async function replaceSchedule(plan: Entry[], style: NotificationStyle, lang: Lang) {
  const wanted = new Map<string, { e: Entry; last: boolean }>(
    plan.map((e, i) => {
      const last = i === plan.length - 1;
      return [`motive-${e.at}-${e.id}-${style}-${lang}-${last}`, { e, last }];
    }),
  );
  for (const n of await Notifications.getAllScheduledNotificationsAsync()) {
    if (wanted.has(n.identifier)) wanted.delete(n.identifier);
    else if (n.identifier.startsWith('motive-')) {
      await Notifications.cancelScheduledNotificationAsync(n.identifier);
    }
  }
  for (const [identifier, { e, last }] of wanted) {
    await Notifications.scheduleNotificationAsync({
      identifier,
      content: content(e.id, style, lang, last),
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: e.at, channelId: channelId(style) },
    });
  }
}

export async function sendTest(id: string, style: NotificationStyle, lang: Lang) {
  if (!(await hasPermission(true))) return false;
  await Notifications.scheduleNotificationAsync({
    content: content(id, style, lang, false),
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, channelId: channelId(style),
    },
  });
  return true;
}
