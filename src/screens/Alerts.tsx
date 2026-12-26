import * as Notifications from 'expo-notifications';
import { Linking, Platform, ScrollView, Switch, Text, View } from 'react-native';
import { Chips, Glass, IconButton, Press, s as ui } from '../components/ui';
import { getQuote, QUOTES } from '../data/quotes';
import { CATEGORY, Lang, STRINGS } from '../i18n';
import { NotificationStyle, sendTest } from '../lib/notifications';
import { Settings, setSettings, State, sync } from '../lib/store';
import { C } from '../theme';

const clock = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

export default function Alerts({ state, lang }: { state: State; lang: Lang }) {
  const t = STRINGS[lang];
  const { settings } = state;
  const q = getQuote(state.currentId) ?? QUOTES[0];
  const apply = async (patch: Partial<Settings>, ask = false) => {
    await setSettings(patch);
    await sync(true, ask);
  };
  const lastPlanned = state.plan[state.plan.length - 1];

  const time = (label: string, key: 'start' | 'end') => (
    <View style={ui.row}>
      <Text style={[ui.text, { flex: 1 }]}>{label}</Text>
      <IconButton icon="remove" label={`${label} −30`} onPress={() => apply({ [key]: (settings[key] + 1410) % 1440 })} />
      <Text style={[ui.text, { width: 56, textAlign: 'center', fontSize: 18 }]}>{clock(settings[key])}</Text>
      <IconButton icon="add" label={`${label} +30`} onPress={() => apply({ [key]: (settings[key] + 30) % 1440 })} />
    </View>
  );
  const toggle = (label: string, value: boolean, change: (v: boolean) => void) => (
    <View style={ui.row}>
      <Text style={[ui.text, { fontSize: 17, flex: 1 }]}>{label}</Text>
      <Switch value={value} onValueChange={change} trackColor={{ true: C.burgundy, false: C.graphite }} thumbColor={C.white} />
    </View>
  );

  return (
    <ScrollView contentContainerStyle={ui.scroll}>
      <Text style={ui.title}>{t.notifications}</Text>
      <Glass style={ui.card}>
        {toggle(t.enable, settings.enabled, (v) => apply({ enabled: v }, v))}
        {settings.enabled && !state.permitted && (
          <>
            <Text style={ui.dim}>{t.blockedHint}</Text>
            <Press label={t.openSettings} onPress={() => Linking.openSettings()}>
              <Text style={[ui.text, { color: '#C2667F' }]}>{t.openSettings}</Text>
            </Press>
          </>
        )}
        {lastPlanned && (
          <Text style={ui.dim}>
            {t.scheduledUntil}: {new Date(lastPlanned.at).toLocaleString(lang === 'ru' ? 'ru-RU' : 'en-US')}
          </Text>
        )}
      </Glass>

      <Glass style={ui.card}>
        <Text style={ui.dim}>{t.interval}</Text>
        <Chips
          value={settings.interval}
          onChange={(interval) => apply({ interval })}
          options={[30, 60, 120, 180].map((v) => ({
            value: v, label: v < 60 ? `${v} ${lang === 'ru' ? 'мин' : 'min'}` : `${v / 60} ${lang === 'ru' ? 'ч' : 'h'}`,
          }))}
        />
        {time(t.from, 'start')}
        {time(t.to, 'end')}
      </Glass>

      <Glass style={ui.card}>
        <Text style={ui.dim}>{t.style}</Text>
        <Chips<NotificationStyle>
          value={settings.style}
          onChange={(style) => apply({ style })}
          options={(['classic', 'category', 'silent'] as const).map((v) => ({ value: v, label: t[v] }))}
        />
        <Text style={ui.dim}>{t.preview}</Text>
        <View style={{ padding: 14, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.08)' }}>
          <Text style={[ui.text, { fontWeight: '700' }]}>
            {settings.style === 'category' ? CATEGORY[q.category][lang].name : 'MOTIVE'}
          </Text>
          <Text style={ui.text}>{q[lang]}</Text>
        </View>
        <Press label={t.test} onPress={() => sendTest(q.id, settings.style, lang)}>
          <Text style={[ui.text, { color: '#C2667F' }]}>{t.test}</Text>
        </Press>
      </Glass>

      {Platform.OS === 'ios' && (
        <Glass style={ui.card}>
          {toggle(t.island, settings.island, (island) => apply({ island }))}
          <Text style={ui.dim}>{settings.island && !state.liveOk ? t.islandError : t.islandHint}</Text>
        </Glass>
      )}
      {Platform.OS === 'android' && (
        <Glass style={ui.card}>
          <Press
            label={t.exact}
            onPress={async () => { await Notifications.requestExactAlarmPermissionsAsync(); }}
          >
            <Text style={[ui.text, { color: '#C2667F' }]}>{t.exact}</Text>
          </Press>
          <Text style={ui.dim}>{t.exactHint}</Text>
        </Glass>
      )}
    </ScrollView>
  );
}
