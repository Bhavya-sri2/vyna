import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { loadFeeling, saveFeeling } from '@/lib/journal';

const PICTURE_WIDTH = 1152;
const PICTURE_HEIGHT = 2048;

const feelings = [
  { name: 'Heavy', like: 'like the rain', reply: "That sounds hard. Sit by the fire as long as you need. If it feels like too much, in the US you can call or text 988 at any hour." },
  { name: 'In between', like: 'like the candle', reply: 'In between is a fine place to be. There is no rush here.' },
  { name: 'Light', like: 'like the fire', reply: 'So glad. Stay a while and enjoy the warmth.' },
];

export default function CabinScreen() {
  const screen = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const [chosen, setChosen] = useState<string | null>(null);
  const scale = Math.max(screen.width / PICTURE_WIDTH, screen.height / PICTURE_HEIGHT);
  const reply = feelings.find((f) => f.name === chosen)?.reply;

  // Remember today's answer if the person has already been here.
  useEffect(() => {
    loadFeeling().then((saved) => setChosen((now) => now ?? saved)).catch(() => {});
  }, []);

  // The glow of the fire goes up and down, a little unevenly, like a real one.
  const glow = useSharedValue(0.6);
  useEffect(() => {
    if (reduceMotion) return;
    glow.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 500 }),
        withTiming(0.5, { duration: 380 }),
        withTiming(0.85, { duration: 620 }),
        withTiming(0.4, { duration: 450 }),
      ),
      -1,
      true,
    );
  }, [glow, reduceMotion]);
  const fire = useAnimatedStyle(() => ({ opacity: glow.value }));

  return (
    <View style={styles.screen}>
      <View style={{ width: PICTURE_WIDTH * scale, height: PICTURE_HEIGHT * scale }}>
        <Image
          source={require('@/assets/images/cabin.jpg')}
          style={StyleSheet.absoluteFill}
          accessible
          accessibilityLabel="Inside the cabin. A fire burns beside a green armchair with a knitted blanket, and rain runs down a big window looking out on the forest."
        />
        <Animated.View pointerEvents="none" style={[styles.fire, { left: 170 * scale, top: 1080 * scale }, fire]} />
        <Animated.View pointerEvents="none" style={[styles.candle, { left: 830 * scale, top: 1375 * scale }, fire]} />
      </View>

      <Pressable accessibilityRole="button" onPress={() => router.push('/calm')} style={[styles.calm, { top: insets.top + 4 }]}>
        <Text style={styles.leaveText}>Calm me now</Text>
      </Pressable>

      <View style={[styles.words, { paddingBottom: insets.bottom + 16 }]}>
        <Text accessibilityRole="header" style={styles.question}>How are you today?</Text>
        {reply && <Text style={styles.reply}>{reply}</Text>}

        <View style={styles.feelings}>
          {feelings.map((f) => {
            const color = chosen === f.name ? '#e9c46a' : '#eef2ea';
            return (
              <Pressable
                key={f.name}
                accessibilityRole="button"
                accessibilityLabel={`${f.name}, ${f.like}`}
                accessibilityState={{ selected: chosen === f.name }}
                onPress={() => {
                  setChosen(f.name);
                  saveFeeling(f.name).catch(() => {});
                  AccessibilityInfo.announceForAccessibility(f.reply);
                }}
                style={styles.feeling}>
                <Text style={[styles.feelingName, { color }]}>{f.name}</Text>
                <Text style={[styles.feelingLike, { color }]}>{f.like}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.links}>
          <Pressable accessibilityRole="button" onPress={() => router.push('/journal')} style={styles.leave}>
            <Text style={[styles.leaveText, styles.write]}>Write it down</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={styles.leave}>
            <Text style={styles.leaveText}>Step outside</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#120b06', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  fire: { position: 'absolute', width: 4, height: 4, borderRadius: 2, boxShadow: '0 0 90px 55px rgba(255, 150, 50, 0.4)' },
  candle: { position: 'absolute', width: 2, height: 2, borderRadius: 1, boxShadow: '0 0 34px 16px rgba(255, 180, 90, 0.45)' },
  calm: { position: 'absolute', right: 4, minHeight: 48, justifyContent: 'center', paddingHorizontal: 16 },
  words: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 8,
    alignItems: 'center',
    backgroundColor: 'rgba(18, 11, 6, 0.72)',
    boxShadow: '0 0 50px 50px rgba(18, 11, 6, 0.72)',
  },
  question: { color: '#eef2ea', fontSize: 28, textAlign: 'center' },
  reply: { color: '#eef2ea', fontSize: 17, lineHeight: 25, textAlign: 'center', marginTop: 10, maxWidth: 420 },
  feelings: { flexDirection: 'row', marginTop: 12, width: '100%', maxWidth: 440 },
  feeling: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center' },
  feelingName: { fontSize: 18, fontWeight: '600', textAlign: 'center' },
  feelingLike: { fontSize: 14, marginTop: 3, textAlign: 'center' },
  links: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  write: { color: '#e9c46a' },
  leave: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 20, marginTop: 4 },
  leaveText: { color: '#eef2ea', fontSize: 17, fontWeight: '600' },
});
