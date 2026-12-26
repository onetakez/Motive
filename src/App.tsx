import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Animated, AppState, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ambient, Glass, IconName, Press } from './components/ui';
import { resolveLang, STRINGS } from './i18n';
import { registerBackground } from './lib/background';
import { setHaptics } from './lib/haptics';
import { showQuote, State, subscribe, sync } from './lib/store';
import Alerts from './screens/Alerts';
import Home from './screens/Home';
import Library from './screens/Library';
import SettingsScreen from './screens/Settings';
import { C } from './theme';

const TABS = [
  ['home', 'sparkles'], ['alerts', 'notifications'], ['favorites', 'heart'],
  ['history', 'time'], ['settings', 'options'],
] as const;
type Tab = (typeof TABS)[number][0];

export default function App() {
  const [state, setState] = useState<State | null>(null);
  const [tab, setTab] = useState<Tab>('home');
  const fade = useRef(new Animated.Value(1)).current;
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    const off = subscribe(setState);
    const refresh = () => { sync(true).catch(console.warn); };
    refresh();
    registerBackground();
    const app = AppState.addEventListener('change', (a) => { if (a === 'active') refresh(); });
    const received = Notifications.addNotificationReceivedListener(refresh);
    return () => { off(); app.remove(); received.remove(); };
  }, []);

  // A tap on a notification opens its quote.
  const ready = state !== null;
  useEffect(() => {
    const id = response?.notification.request.content.data?.quoteId;
    if (ready && typeof id === 'string') {
      sync(true).then(() => showQuote(id)); // after sync, so the tapped quote wins
      setTab('home');
      Notifications.clearLastNotificationResponseAsync();
    }
  }, [response, ready]);

  useEffect(() => {
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 280, useNativeDriver: true }).start();
  }, [tab, fade]);

  if (!state) return <View style={{ flex: 1, backgroundColor: C.black }} />;
  setHaptics(state.settings.haptics);
  const lang = resolveLang(state.settings.lang);

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: C.black }}>
        <StatusBar style="light" />
        <Ambient theme={state.settings.theme} />
        <SafeAreaView style={{ flex: 1 }}>
          <Animated.View style={{ flex: 1, opacity: fade }}>
            {tab === 'home' && <Home state={state} lang={lang} />}
            {tab === 'alerts' && <Alerts state={state} lang={lang} />}
            {(tab === 'favorites' || tab === 'history') && (
              <Library state={state} lang={lang} mode={tab} onOpen={() => setTab('home')} />
            )}
            {tab === 'settings' && <SettingsScreen state={state} lang={lang} openAlerts={() => setTab('alerts')} />}
          </Animated.View>
          <Glass style={{ position: 'absolute', left: 14, right: 14, bottom: 8, flexDirection: 'row', paddingVertical: 8 }}>
            {TABS.map(([key, icon]) => (
              <Press key={key} label={STRINGS[lang][key]} selected={tab === key} onPress={() => setTab(key)} style={{ flex: 1 }}>
                <View style={{ alignItems: 'center', gap: 3 }}>
                  <View style={{ paddingHorizontal: 14, paddingVertical: 4, borderRadius: 14, backgroundColor: tab === key ? C.burgundy : 'transparent' }}>
                    <Ionicons name={(tab === key ? icon : `${icon}-outline`) as IconName} size={20} color={tab === key ? C.white : C.silver} />
                  </View>
                  <Text numberOfLines={1} style={{ color: tab === key ? C.white : C.silver, fontSize: 10 }}>{STRINGS[lang][key]}</Text>
                </View>
              </Press>
            ))}
          </Glass>
        </SafeAreaView>
      </View>
    </SafeAreaProvider>
  );
}
