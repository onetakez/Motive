import { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  PanResponder,
  Share,
  Text,
  View,
} from 'react-native';

import { Glass, IconButton, s as ui } from '../components/ui';
import { getQuote, QUOTES } from '../data/quotes';
import { CATEGORY, T } from '../strings';
import { success } from '../lib/haptics';
import {
  nextQuote,
  State,
  showQuote,
  toggleFavorite,
} from '../lib/store';
import { C } from '../theme';

export default function Home({ state }: { state: State }) {
  const q = getQuote(state.currentId) ?? QUOTES[0];
  const fav = state.favorites.includes(q.id);

  const appear = useRef(new Animated.Value(0)).current;
  const heart = useRef(new Animated.Value(1)).current;
  const drag = useRef(new Animated.ValueXY()).current;

  useEffect(() => {
    appear.setValue(0);

    Animated.timing(appear, {
      toValue: 1,
      duration: 450,
      useNativeDriver: true,
    }).start();
  }, [q.id, appear]);

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) =>
          Math.abs(g.dx) > 12 || Math.abs(g.dy) > 12,

        onPanResponderMove: (_, g) => {
          drag.setValue({
            x: g.dx * 0.25,
            y: g.dy * 0.25,
          });
        },

        onPanResponderRelease: (_, g) => {
          const horizontal = Math.abs(g.dx) > Math.abs(g.dy);

          if (horizontal && g.dx < -65) {
            void nextQuote();
          } else if (horizontal && g.dx > 65) {
            const index = QUOTES.findIndex((item) => item.id === q.id);
            const previous =
              QUOTES[(index - 1 + QUOTES.length) % QUOTES.length];

            void showQuote(previous.id);
          } else if (!horizontal && g.dy > 75 && !fav) {
            success();
            void toggleFavorite(q.id);

            Animated.sequence([
              Animated.spring(heart, {
                toValue: 1.35,
                useNativeDriver: true,
              }),
              Animated.spring(heart, {
                toValue: 1,
                useNativeDriver: true,
              }),
            ]).start();
          }

          Animated.spring(drag, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: true,
            speed: 20,
          }).start();
        },

        onPanResponderTerminate: () => {
          Animated.spring(drag, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: true,
          }).start();
        },
      }),
    [q.id, fav, drag, heart],
  );

  const status = !state.settings.enabled
    ? T.off
    : state.permitted
      ? T.active
      : T.blocked;

  const live = state.settings.enabled && state.permitted;

  return (
    <View style={{ flex: 1, padding: 20, paddingBottom: 110 }}>
      <View style={ui.row}>
        <View>
          <Text
            style={{
              color: C.white,
              fontSize: 20,
              fontWeight: '800',
              letterSpacing: 6,
            }}
          >
            MOTIVE
          </Text>

          <Text style={ui.dim}>
            {new Date().toLocaleDateString('ru-RU', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: live ? '#C2667F' : '#555',
            }}
          />
          <Text style={ui.dim}>{status}</Text>
        </View>
      </View>

      <View
        style={{ flex: 1, justifyContent: 'center' }}
        {...pan.panHandlers}
      >
        <Animated.View
          style={{ transform: drag.getTranslateTransform() }}
        >
          <Glass
            style={{
              padding: 28,
              minHeight: 320,
              justifyContent: 'center',
            }}
          >
            <Animated.View
              style={{
                gap: 20,
                opacity: appear,
                transform: [
                  {
                    translateY: appear.interpolate({
                      inputRange: [0, 1],
                      outputRange: [14, 0],
                    }),
                  },
                ],
              }}
            >
              <Text
                style={{
                  color: '#C2667F',
                  fontSize: 12,
                  fontWeight: '700',
                  letterSpacing: 2,
                }}
              >
                {CATEGORY[q.category].toUpperCase()}
              </Text>

              <Text
                style={{
                  color: C.white,
                  fontSize: q.text.length > 60 ? 28 : 36,
                  lineHeight: q.text.length > 60 ? 36 : 44,
                  fontWeight: '600',
                }}
              >
                {q.text}
              </Text>

              {q.author && (
                <Text style={ui.dim}>— {q.author}</Text>
              )}
            </Animated.View>
          </Glass>
        </Animated.View>

        <View style={{ alignItems: 'center', marginTop: 16, gap: 5 }}>
          <Text style={ui.dim}>{T.swipeLeft}</Text>
          <Text style={ui.dim}>{T.swipeRight}</Text>
          <Text style={ui.dim}>{T.swipeDown}</Text>
        </View>
      </View>

      <View
        style={[
          ui.row,
          {
            justifyContent: 'center',
            gap: 18,
          },
        ]}
      >
        <Animated.View style={{ transform: [{ scale: heart }] }}>
          <IconButton
            icon={fav ? 'heart' : 'heart-outline'}
            label={T.favorite}
            active={fav}
            onPress={() => {
              if (!fav) {
                success();

                Animated.sequence([
                  Animated.spring(heart, {
                    toValue: 1.3,
                    useNativeDriver: true,
                  }),
                  Animated.spring(heart, {
                    toValue: 1,
                    useNativeDriver: true,
                  }),
                ]).start();
              }

              void toggleFavorite(q.id);
            }}
          />
        </Animated.View>

        <IconButton
          icon="share-outline"
          label={T.share}
          onPress={() =>
            Share.share({
              message: `${q.text}\n— ${q.author ?? 'MOTIVE'}`,
            })
          }
        />
      </View>
    </View>
  );
}
