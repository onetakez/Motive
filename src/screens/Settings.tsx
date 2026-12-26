import Constants from 'expo-constants';
import { ScrollView, Switch, Text, View } from 'react-native';
import { Chips, Glass, Press, s as ui } from '../components/ui';
import { QUOTES } from '../data/quotes';
import { T } from '../strings';
import { setSettings, State } from '../lib/store';
import { C, ThemeName } from '../theme';

export default function SettingsScreen({ state, openAlerts }: {
  state: State; openAlerts: () => void;
}) {
  return (
    <ScrollView contentContainerStyle={ui.scroll}>
      <Text style={ui.title}>{T.settings}</Text>
      <Glass style={ui.card}>
        <Text style={ui.dim}>{T.theme}</Text>
        <Chips<ThemeName>
          value={state.settings.theme}
          onChange={(theme) => setSettings({ theme })}
          options={[{ value: 'burgundy', label: 'Burgundy' }, { value: 'graphite', label: 'Graphite' }, { value: 'onyx', label: 'Onyx' }]}
        />
      </Glass>
      <Glass style={ui.card}>
        <View style={ui.row}>
          <Text style={ui.text}>{T.haptics}</Text>
          <Switch value={state.settings.haptics} onValueChange={(haptics) => { setSettings({ haptics }); }} trackColor={{ true: C.burgundy, false: C.graphite }} thumbColor={C.white} />
        </View>
      </Glass>
      <Glass style={ui.card}>
        <Press label={T.notifications} onPress={openAlerts}>
          <Text style={ui.text}>{T.notifications} →</Text>
        </Press>
      </Glass>
      <Glass style={ui.card}>
        <Text style={ui.dim}>{T.about}</Text>
        <Text style={ui.text}>MOTIVE {Constants.expoConfig?.version}</Text>
        <Text style={ui.dim}>Stay focused. Keep moving. · {QUOTES.length}</Text>
      </Glass>
    </ScrollView>
  );
}
