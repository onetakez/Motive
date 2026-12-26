import { useEffect, useState } from 'react';
import * as Notifications from 'expo-notifications';
import {
  Linking,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Chips, Glass, IconButton, Press, s as ui } from '../components/ui';
import { getQuote, QUOTES } from '../data/quotes';
import { CATEGORY, T } from '../strings';
import { NotificationStyle, sendTest } from '../lib/notifications';
import { Settings, setSettings, State, sync } from '../lib/store';
import { C } from '../theme';

const clock = (m: number) =>
  `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

export default function Alerts({ state }: { state: State }) {
  const { settings } = state;

  const q = getQuote(state.currentId) ?? QUOTES[0];

  const [customInterval, setCustomInterval] = useState(
    String(settings.interval),
  );

  useEffect(() => {
    setCustomInterval(String(settings.interval));
  }, [settings.interval]);

  const apply = async (patch: Partial<Settings>, ask = false) => {
    await setSettings(patch);
    await sync(ask);
  };

  const commitInterval = () => {
    const parsed = Number(customInterval);

    if (!Number.isFinite(parsed)) {
      setCustomInterval(String(settings.interval));
      return;
    }

    const interval = Math.min(1440, Math.max(5, Math.round(parsed)));

    setCustomInterval(String(interval));

    if (interval !== settings.interval) {
      void apply({ interval });
    }
  };

  const lastPlanned = state.plan[state.plan.length - 1];

  const time = (label: string, key: 'start' | 'end') => (
    <View style={ui.row}>
      <Text style={[ui.text, { flex: 1 }]}>{label}</Text>

      <IconButton
        icon="remove"
        label={`${label} −30`}
        onPress={() =>
          void apply({
            [key]: (settings[key] + 1410) % 1440,
          })
        }
      />

      <Text
        style={[
          ui.text,
          { width: 56, textAlign: 'center', fontSize: 18 },
        ]}
      >
        {clock(settings[key])}
      </Text>

      <IconButton
        icon="add"
        label={`${label} +30`}
        onPress={() =>
          void apply({
            [key]: (settings[key] + 30) % 1440,
          })
        }
      />
    </View>
  );

  const toggle = (
    label: string,
    value: boolean,
    change: (v: boolean) => void,
  ) => (
    <View style={ui.row}>
      <Text style={[ui.text, { fontSize: 17, flex: 1 }]}>
        {label}
      </Text>

      <Switch
        value={value}
        onValueChange={change}
        trackColor={{
          true: C.burgundy,
          false: C.graphite,
        }}
        thumbColor={C.white}
      />
    </View>
  );

  return (
    <ScrollView contentContainerStyle={ui.scroll}>
      <Text style={ui.title}>{T.notifications}</Text>

      <Glass style={ui.card}>
        {toggle(T.enable, settings.enabled, (v) =>
          void apply({ enabled: v }, v),
        )}

        {settings.enabled && !state.permitted && (
          <>
            <Text style={ui.dim}>{T.blockedHint}</Text>

            <Press
              label={T.openSettings}
              onPress={() => void Linking.openSettings()}
            >
              <Text style={[ui.text, { color: '#C2667F' }]}>
                {T.openSettings}
              </Text>
            </Press>
          </>
        )}

        {lastPlanned && (
          <Text style={ui.dim}>
            {T.scheduledUntil}:{' '}
            {new Date(lastPlanned.at).toLocaleString('ru-RU')}
          </Text>
        )}
      </Glass>

      <Glass style={ui.card}>
        <Text style={ui.dim}>{T.interval}</Text>

        <Chips
          value={settings.interval}
          onChange={(interval) => void apply({ interval })}
          options={[15, 30, 60, 120, 180].map((v) => ({
            value: v,
            label: v < 60 ? `${v} мин` : `${v / 60} ч`,
          }))}
        />

        <Text style={ui.dim}>{T.customInterval}</Text>

        <View style={ui.row}>
          <TextInput
            value={customInterval}
            onChangeText={setCustomInterval}
            onEndEditing={commitInterval}
            onSubmitEditing={commitInterval}
            keyboardType="number-pad"
            returnKeyType="done"
            maxLength={4}
            placeholder="Например, 45"
            placeholderTextColor="#777"
            style={{
              color: C.white,
              backgroundColor: 'rgba(255,255,255,0.08)',
              borderRadius: 14,
              paddingHorizontal: 16,
              paddingVertical: 12,
              fontSize: 17,
              width: 130,
            }}
          />

          <Text style={ui.dim}>{T.intervalHint}</Text>
        </View>

        {time(T.from, 'start')}
        {time(T.to, 'end')}
      </Glass>

      <Glass style={ui.card}>
        <Text style={ui.dim}>{T.style}</Text>

        <Chips<NotificationStyle>
          value={settings.style}
          onChange={(style) => void apply({ style })}
          options={(['classic', 'category', 'silent'] as const).map(
            (v) => ({
              value: v,
              label: T[v],
            }),
          )}
        />

        <Text style={ui.dim}>{T.preview}</Text>

        <View
          style={{
            padding: 14,
            borderRadius: 18,
            backgroundColor: 'rgba(255,255,255,0.08)',
          }}
        >
          <Text style={[ui.text, { fontWeight: '700' }]}>
            {settings.style === 'category'
              ? CATEGORY[q.category]
              : 'MOTIVE'}
          </Text>

          <Text style={ui.text}>{q.text}</Text>
        </View>

        <Press
          label={T.test}
          onPress={() => void sendTest(q.id, settings.style)}
        >
          <Text style={[ui.text, { color: '#C2667F' }]}>
            {T.test}
          </Text>
        </Press>
      </Glass>

      <Glass style={ui.card}>
        <Press
          label={T.exact}
          onPress={async () => {
            await Notifications.requestExactAlarmPermissionsAsync();
          }}
        >
          <Text style={[ui.text, { color: '#C2667F' }]}>
            {T.exact}
          </Text>
        </Press>

        <Text style={ui.dim}>{T.exactHint}</Text>
      </Glass>
    </ScrollView>
  );
      }
