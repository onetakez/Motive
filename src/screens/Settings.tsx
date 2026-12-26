import Constants from 'expo-constants';
import { ScrollView, Switch, Text, View } from 'react-native';
import { Chips, Glass, Press, s as ui } from '../components/ui';
import { QUOTES } from '../data/quotes';
import { Lang, LangSetting, STRINGS } from '../i18n';
import { setSettings, State, sync } from '../lib/store';
import { C, ThemeName } from '../theme';

export default function SettingsScreen({ state, lang, openAlerts }: {
  state: State; lang: Lang; openAlerts: () => void;
}) {
  const t = STRINGS[lang];
  return (
    <ScrollView contentContainerStyle={ui.scroll}>
      <Text style={ui.title}>{t.settings}</Text>
      <Glass style={ui.card}>
        <Text style={ui.dim}>{t.language}</Text>
        <Chips<LangSetting>
          value={state.settings.lang}
          onChange={async (l) => { await setSettings({ lang: l }); await sync(true); }}
          options={[{ value: 'system', label: t.system }, { value: 'en', label: 'English' }, { value: 'ru', label: 'Русский' }]}
        />
      </Glass>
      <Glass style={ui.card}>
        <Text style={ui.dim}>{t.theme}</Text>
        <Chips<ThemeName>
          value={state.settings.theme}
          onChange={(theme) => setSettings({ theme })}
          options={[{ value: 'burgundy', label: 'Burgundy' }, { value: 'graphite', label: 'Graphite' }, { value: 'onyx', label: 'Onyx' }]}
        />
      </Glass>
      <Glass style={ui.card}>
        <View style={ui.row}>
          <Text style={ui.text}>{t.haptics}</Text>
          <Switch value={state.settings.haptics} onValueChange={(haptics) => { setSettings({ haptics }); }} trackColor={{ true: C.burgundy, false: C.graphite }} thumbColor={C.white} />
        </View>
      </Glass>
      <Glass style={ui.card}>
        <Press label={t.notifications} onPress={openAlerts}>
          <Text style={ui.text}>{t.notifications} →</Text>
        </Press>
      </Glass>
      <Glass style={ui.card}>
        <Text style={ui.dim}>{t.about}</Text>
        <Text style={ui.text}>MOTIVE {Constants.expoConfig?.version}</Text>
        <Text style={ui.dim}>Stay focused. Keep moving. · {QUOTES.length}</Text>
      </Glass>
    </ScrollView>
  );
}
