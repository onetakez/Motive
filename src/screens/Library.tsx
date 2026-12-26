import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { FlatList, Share, Text, View } from 'react-native';
import { Glass, IconButton, Press, s as ui } from '../components/ui';
import { getQuote } from '../data/quotes';
import { CATEGORY, Lang, STRINGS } from '../i18n';
import { success } from '../lib/haptics';
import { showQuote, State, toggleFavorite } from '../lib/store';

/** Favorites and History share one list. */
export default function Library({ state, lang, mode, onOpen }: {
  state: State; lang: Lang; mode: 'favorites' | 'history'; onOpen: () => void;
}) {
  const t = STRINGS[lang];
  const [copied, setCopied] = useState('');
  const rows: { key: string; id: string; at?: number }[] =
    mode === 'favorites'
      ? state.favorites.map((id) => ({ key: id, id }))
      : state.history.map((e) => ({ key: `${e.at}`, id: e.id, at: e.at }));

  return (
    <FlatList
      data={rows.filter((r) => getQuote(r.id))}
      keyExtractor={(r) => r.key}
      contentContainerStyle={ui.scroll}
      ListHeaderComponent={<Text style={ui.title}>{mode === 'favorites' ? t.favorites : t.history}</Text>}
      ListEmptyComponent={<Text style={ui.dim}>{mode === 'favorites' ? t.noFavorites : t.noHistory}</Text>}
      renderItem={({ item }) => {
        const q = getQuote(item.id)!;
        const when = item.at
          ? new Date(item.at).toLocaleString(lang === 'ru' ? 'ru-RU' : 'en-US', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
          : CATEGORY[q.category][lang].name;
        return (
          <Glass style={ui.card}>
            <Press label={q[lang]} onPress={() => { showQuote(q.id); onOpen(); }}>
              <Text style={[ui.text, { fontSize: 19, lineHeight: 26 }]}>{q[lang]}</Text>
              {q.author && <Text style={ui.dim}>— {q.author}</Text>}
            </Press>
            <View style={ui.row}>
              <Text style={[ui.dim, { flex: 1 }]}>{copied === item.key ? t.copied : when}</Text>
              {mode === 'favorites' && (
                <>
                  <IconButton icon="copy-outline" label={t.copy} onPress={async () => { await Clipboard.setStringAsync(q[lang]); success(); setCopied(item.key); }} />
                  <IconButton icon="share-outline" label={t.share} onPress={() => Share.share({ message: q[lang] })} />
                  <IconButton icon="trash-outline" label={t.remove} onPress={() => toggleFavorite(q.id)} />
                </>
              )}
            </View>
          </Glass>
        );
      }}
    />
  );
}
