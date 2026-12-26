import type { Category } from './data/quotes';

export const T = {
  home: 'Главная',
  alerts: 'Сигналы',
  favorites: 'Избранное',
  history: 'История',
  settings: 'Настройки',

  next: 'Следующая цитата',
  share: 'Поделиться',
  favorite: 'В избранное',
  copy: 'Копировать',
  remove: 'Удалить',
  copied: 'Скопировано',

  swipeLeft: 'Свайп влево — следующая цитата',
  swipeRight: 'Свайп вправо — предыдущая цитата',
  swipeDown: 'Свайп вниз — добавить в избранное',

  active: 'Напоминания включены',
  off: 'Напоминания выключены',
  blocked: 'Уведомления запрещены',

  notifications: 'Уведомления',
  enable: 'Напоминания',
  interval: 'Интервал',
  customInterval: 'Свой интервал (в минутах)',
  intervalHint: 'От 5 до 1440 минут',
  from: 'Начало',
  to: 'Окончание',

  preview: 'Предпросмотр',
  style: 'Стиль',
  classic: 'Обычный',
  category: 'С темой',
  silent: 'Без звука',

  test: 'Проверить через 5 секунд',
  openSettings: 'Открыть настройки системы',
  blockedHint: 'Уведомления для MOTIVE выключены в настройках системы.',

  exact: 'Разрешить точное время',
  exactHint: 'Без этого Android может присылать напоминания с задержкой.',
  scheduledUntil: 'Запланировано до',
  refresh: 'Откройте MOTIVE, чтобы напоминания продолжались',

  noFavorites: 'Пока пусто. Нажмите на сердце у цитаты.',
  noHistory: 'Здесь появятся полученные напоминания.',

  theme: 'Тема',
  haptics: 'Тактильная отдача',
  about: 'О приложении',
};

export const CATEGORY: Record<Category, string> = {
  discipline: 'Дисциплина',
  success: 'Успех',
  focus: 'Концентрация',
  ambition: 'Амбиции',
  mindset: 'Мышление',
  consistency: 'Постоянство',
  confidence: 'Уверенность',
  noexcuses: 'Без оправданий',
};
