import { getLocales } from 'expo-localization';
import type { Category } from './data/quotes';

export type Lang = 'en' | 'ru';
export type LangSetting = Lang | 'system';
export const resolveLang = (l: LangSetting): Lang =>
  l !== 'system' ? l : getLocales()[0]?.languageCode === 'ru' ? 'ru' : 'en';

const en = {
  home: 'Home', alerts: 'Alerts', favorites: 'Favorites', history: 'History', settings: 'Settings',
  next: 'Next quote', share: 'Share', favorite: 'Favorite', copy: 'Copy', remove: 'Remove', copied: 'Copied',
  active: 'Reminders on', off: 'Reminders off', blocked: 'Notifications blocked',
  notifications: 'Notifications', enable: 'Hourly reminders', interval: 'Interval', from: 'From', to: 'Until',
  preview: 'Preview', style: 'Style', classic: 'Classic', category: 'Category', silent: 'Silent',
  test: 'Send a test in 5 seconds', openSettings: 'Open system settings',
  blockedHint: 'Notifications are turned off for MOTIVE in system settings.',
  exact: 'Allow exact timing (Android)', exactHint: 'Without it Android may deliver reminders late.',
  island: 'Dynamic Island', islandHint: 'iOS shows a Live Activity for up to 8 hours. Open MOTIVE to start or refresh it.',
  islandError: 'Live Activity could not start. Check that Live Activities are allowed.',
  scheduledUntil: 'Scheduled until', refresh: 'Open MOTIVE to keep reminders coming',
  noFavorites: 'No favorites yet. Tap the heart on a quote.', noHistory: 'Delivered reminders will appear here.',
  language: 'Language', system: 'System', theme: 'Theme', haptics: 'Haptics', about: 'About',
};
const ru: typeof en = {
  home: 'Главная', alerts: 'Сигналы', favorites: 'Избранное', history: 'История', settings: 'Настройки',
  next: 'Следующая цитата', share: 'Поделиться', favorite: 'В избранное', copy: 'Копировать', remove: 'Удалить', copied: 'Скопировано',
  active: 'Напоминания включены', off: 'Напоминания выключены', blocked: 'Уведомления запрещены',
  notifications: 'Уведомления', enable: 'Напоминания', interval: 'Интервал', from: 'Начало', to: 'Окончание',
  preview: 'Предпросмотр', style: 'Стиль', classic: 'Обычный', category: 'С темой', silent: 'Без звука',
  test: 'Проверить через 5 секунд', openSettings: 'Открыть настройки системы',
  blockedHint: 'Уведомления для MOTIVE выключены в настройках системы.',
  exact: 'Разрешить точное время (Android)', exactHint: 'Без этого Android может присылать напоминания с задержкой.',
  island: 'Dynamic Island', islandHint: 'iOS показывает Live Activity не более 8 часов. Откройте MOTIVE, чтобы запустить или обновить её.',
  islandError: 'Не удалось запустить Live Activity. Проверьте, разрешены ли эфиры активности.',
  scheduledUntil: 'Запланировано до', refresh: 'Откройте MOTIVE, чтобы напоминания продолжались',
  noFavorites: 'Пока пусто. Нажмите на сердце у цитаты.', noHistory: 'Здесь появятся полученные напоминания.',
  language: 'Язык', system: 'Системный', theme: 'Тема', haptics: 'Тактильная отдача', about: 'О приложении',
};
export const STRINGS = { en, ru };

export const CATEGORY: Record<Category, Record<Lang, { name: string; short: string }>> = {
  discipline: { en: { name: 'Discipline', short: 'Hold on' }, ru: { name: 'Дисциплина', short: 'Держись' } },
  success: { en: { name: 'Success', short: 'Finish it' }, ru: { name: 'Успех', short: 'Доведи' } },
  focus: { en: { name: 'Focus', short: 'One task' }, ru: { name: 'Концентрация', short: 'Фокус' } },
  ambition: { en: { name: 'Ambition', short: 'Aim higher' }, ru: { name: 'Амбиции', short: 'Выше цель' } },
  mindset: { en: { name: 'Mindset', short: 'Stay calm' }, ru: { name: 'Мышление', short: 'Спокойно' } },
  consistency: { en: { name: 'Consistency', short: 'Again' }, ru: { name: 'Постоянство', short: 'Ещё шаг' } },
  confidence: { en: { name: 'Confidence', short: 'You can' }, ru: { name: 'Уверенность', short: 'Ты можешь' } },
  noexcuses: { en: { name: 'No Excuses', short: 'Start now' }, ru: { name: 'Без оправданий', short: 'Начинай' } },
};
