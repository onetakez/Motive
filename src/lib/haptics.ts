import * as Haptics from 'expo-haptics';

let on = true;
export const setHaptics = (value: boolean) => { on = value; };
export const tap = () => { if (on) Haptics.selectionAsync().catch(() => {}); };
export const success = () => {
  if (on) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
};
