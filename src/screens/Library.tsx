import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { FlatList, Share, Text, View } from 'react-native';
import { Glass, IconButton, Press, s as ui } from '../components/ui';
import { getQuote } from '../data/quotes';
import { CATEGORY, T } from '../strings';
import { success } from '../lib/haptics';
import { showQuote, State, toggleFavorite } from '../lib/store';

/** Favorites and History share one list. */
export default function Library({ state, mode, onOpen }: {
  state: State; mode: 'favorites' | 'history'; onOpen: () => void;
}) {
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
      ListHeaderComponent={<Text style={ui.title}>{mode === 'favorites' ? T.favorites : T.history}</Text>}
      ListEmptyComponent={<Text style={ui.dim}>{mode === 'favorites' ? T.noFavorites : T.noHistory}</Text>}
      renderItem={({ item }) => {
        const q = getQuote(item.id)!;
        const when = item.at
          ? new Date(item.at).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
          : CATEGORY[q.category];
        return (
          <Glass style={ui.card}>
            <Press label={q.text} onPress={() => { showQuote(q.id); onOpen(); }}>
              <Text style={[ui.text, { fontSize: 19, lineHeight: 26 }]}>{q.text}</Text>
              {q.author && <Text style={ui.dim}>— {q.author}</Text>}
            </Press>
            <View style={ui.row}>
              <Text style={[ui.dim, { flex: 1 }]}>{copied === item.key ? T.copied : when}</Text>
              {mode === 'favorites' && (
                <>
                  <IconButton icon="copy-outline" label={T.copy} onPress={async () => { await Clipboard.setStringAsync(q.text); success(); setCopied(item.key); }} />
                  <IconButton icon="share-outline" label={T.share} onPress={() => Share.share({ message: q.text })} />
                  <IconButton icon="trash-outline" label={T.remove} onPress={() => toggleFavorite(q.id)} />
                </>
              )}
            </View>
          </Glass>
        );
      }}
    />
  );
}
