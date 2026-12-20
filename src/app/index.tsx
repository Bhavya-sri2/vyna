import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Girl, type Place } from '@/components/girl';

// The forest picture is 1152 wide and 2048 tall.
// Every x, y and height below is measured on that picture.
const PICTURE_WIDTH = 1152;
const PICTURE_HEIGHT = 2048;

// x and y are where the feet touch the ground. ratio is width divided by height.
const characters = [
  { name: 'A young deer', source: require('@/assets/images/deer.png'), x: 955, y: 1172, height: 165, ratio: 0.994, flip: true },
  { name: 'A white rabbit', source: require('@/assets/images/rabbit_white.png'), x: 300, y: 1452, height: 112, ratio: 1.199, flip: false },
  { name: 'A brown rabbit eating grass', source: require('@/assets/images/rabbit_grazing.png'), x: 965, y: 1552, height: 120, ratio: 1.481, flip: false },
];

// The parts of the forest you can touch, and what we say when she goes there.
const spots: { place: Place; label: string; going: string; there: string; x: number; y: number; width: number; height: number }[] = [
  { place: 'tree', label: 'The old tree', going: 'She goes back to the old tree', there: 'She is resting under the old tree', x: 200, y: 900, width: 300, height: 600 },
  { place: 'cabin', label: 'The cabin', going: 'She is walking to the cabin', there: 'She is at the cabin', x: 840, y: 880, width: 290, height: 200 },
  { place: 'garden', label: 'The garden', going: 'She is walking up to the garden', there: 'She is in the garden', x: 1010, y: 1010, width: 240, height: 100 },
  { place: 'water', label: 'The water', going: 'She goes down to the water', there: 'She is sitting by the water', x: 620, y: 1480, width: 520, height: 300 },
];

export default function ForestScreen() {
  const screen = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [goTo, setGoTo] = useState<Place>('tree');
  const [message, setMessage] = useState('Where should she go?');

  const say = (text: string) => {
    setMessage(text);
    AccessibilityInfo.announceForAccessibility(text);
  };

  // Make the picture big enough to cover the whole screen.
  const scale = Math.max(screen.width / PICTURE_WIDTH, screen.height / PICTURE_HEIGHT);

  const openCabin = () => {
    router.push('/cabin');
    setMessage('Where should she go?');
  };

  const arrive = (place: Place) => {
    if (place === 'cabin') openCabin();
    else say(spots.find((s) => s.place === place)?.there ?? '');
  };

  return (
    <View style={styles.screen}>
      <View style={{ width: PICTURE_WIDTH * scale, height: PICTURE_HEIGHT * scale }}>
        <Image
          source={require('@/assets/images/forest.jpg')}
          style={StyleSheet.absoluteFill}
          accessible
          accessibilityLabel="A misty forest after rain, with a stream and a small wooden cabin"
        />

        <Girl scale={scale} goTo={goTo} onArrive={arrive} />

        {characters.map((c) => {
          const height = c.height * scale;
          const width = height * c.ratio;
          return (
            <View
              key={c.name}
              accessible
              accessibilityRole="image"
              accessibilityLabel={c.name}
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: c.x * scale - width / 2,
                top: c.y * scale - height,
                width,
                height,
                transform: [{ scaleX: c.flip ? -1 : 1 }],
              }}>
              <Image source={c.source} style={StyleSheet.absoluteFill} />
              {/* A soft shadow over each one, so it matches the forest light */}
              <Image source={c.source} tintColor="#1a2410" style={[StyleSheet.absoluteFill, { opacity: 0.25 }]} />
            </View>
          );
        })}

        {spots.map((spot) => (
          <Pressable
            key={spot.place}
            accessibilityRole="button"
            accessibilityLabel={spot.label}
            onPress={() => {
              if (spot.place === goTo) {
                // She is already at the door, so just go back in.
                if (spot.place === 'cabin' && message === 'Where should she go?') openCabin();
                return;
              }
              setGoTo(spot.place);
              say(spot.going);
            }}
            style={{
              position: 'absolute',
              left: (spot.x - spot.width / 2) * scale,
              top: (spot.y - spot.height / 2) * scale,
              width: spot.width * scale,
              height: spot.height * scale,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            {spot.place !== goTo && <View style={styles.light} />}
          </Pressable>
        ))}
      </View>

      <Text style={[styles.title, { top: insets.top + 12 }]}>VYNA</Text>
      <Text style={[styles.question, { bottom: insets.bottom + 88 }]}>{message}</Text>
      <Pressable accessibilityRole="button" onPress={() => router.push('/calm')} style={[styles.calm, { bottom: insets.bottom + 18 }]}>
        <Text style={styles.calmText}>Calm me now</Text>
      </Pressable>
    </View>
  );
}

const shadow = { textShadowColor: '#000000', textShadowRadius: 8, textShadowOffset: { width: 0, height: 1 } };

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0f150b', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  title: { position: 'absolute', left: 20, color: '#eef2ea', fontSize: 30, letterSpacing: 5, ...shadow },
  light: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#fff3cf', boxShadow: '0 0 14px 6px rgba(255, 224, 154, 0.75)' },
  calm: { position: 'absolute', minHeight: 54, justifyContent: 'center', paddingHorizontal: 30, borderRadius: 27, backgroundColor: '#eef2ea' },
  calmText: { color: '#18210f', fontSize: 18, fontWeight: '600' },
  question: { position: 'absolute', color: '#eef2ea', fontSize: 20, fontWeight: '600', textAlign: 'center', ...shadow },
});