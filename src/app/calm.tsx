import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { useKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Linking, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PICTURE_WIDTH = 1152;
const PICTURE_HEIGHT = 2048;

// 5.5 seconds in and 5.5 seconds out is about five and a half breaths a minute.
const HALF_BREATH = 5500;

// Two light taps mean breathe in. One strong tap means breathe out.
// Not every phone can vibrate, so a failed tap is simply ignored.
function tap(breathingIn: boolean) {
  if (!breathingIn) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
    return;
  }
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}), 220);
}

export default function CalmScreen() {
  useKeepAwake(); // The screen should not go dark in the middle of a breath.

  const screen = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const [breathingIn, setBreathingIn] = useState(true);
  const breath = useSharedValue(0);
  const scale = Math.max(screen.width / PICTURE_WIDTH, screen.height / PICTURE_HEIGHT);

  useEffect(() => {
    const timer = setInterval(() => setBreathingIn((now) => !now), HALF_BREATH);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    breath.value = withTiming(breathingIn ? 1 : 0, { duration: HALF_BREATH, easing: Easing.inOut(Easing.sin) });
    tap(breathingIn);
    AccessibilityInfo.announceForAccessibility(breathingIn ? 'Breathe in' : 'Breathe out');
  }, [breath, breathingIn]);

  const glow = useAnimatedStyle(() => ({
    opacity: 0.25 + breath.value * 0.75,
    transform: [{ scale: reduceMotion ? 1 : 0.6 + breath.value * 0.7 }],
  }));
  const forest = useAnimatedStyle(() => ({
    transform: [{ scale: reduceMotion ? 1 : 1 + breath.value * 0.04 }],
  }));

  const sun = 40 * scale;

  return (
    <View style={styles.screen}>
      <Animated.View style={[{ width: PICTURE_WIDTH * scale, height: PICTURE_HEIGHT * scale }, forest]}>
        <Image source={require('@/assets/images/forest.jpg')} style={StyleSheet.absoluteFill} />
        <View style={styles.dim} />
        <Animated.View
          pointerEvents="none"
          style={[styles.sun, { left: 576 * scale - sun / 2, top: 760 * scale - sun / 2, width: sun, height: sun, borderRadius: sun / 2 }, glow]}
        />
      </Animated.View>

      <View pointerEvents="none" style={styles.middle}>
        <Text style={styles.breath}>{breathingIn ? 'Breathe in' : 'Breathe out'}</Text>
      </View>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 18 }]}>
        <Text style={styles.small}>If this feels uncomfortable, breathe the way you normally do.</Text>
        <Pressable accessibilityRole="button" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={styles.stop}>
          <Text style={styles.stopText}>Stop</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Need a person? In the US, call 988"
          onPress={() => Linking.openURL('tel:988').catch(() => {})}
          style={styles.help}>
          <Text style={styles.small}>Need a person? In the US, call or text <Text style={styles.number}>988</Text></Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0f150b', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  dim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(15, 21, 11, 0.5)' },
  sun: { position: 'absolute', backgroundColor: 'rgba(255, 222, 150, 0.6)', boxShadow: '0 0 110px 75px rgba(255, 222, 150, 0.6)' },
  middle: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', paddingBottom: '14%' },
  breath: { color: '#ffffff', fontSize: 44, textAlign: 'center', textShadowColor: 'rgba(0, 0, 0, 0.85)', textShadowRadius: 14, textShadowOffset: { width: 0, height: 1 } },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', paddingHorizontal: 20, backgroundColor: 'rgba(15, 21, 11, 0.6)', boxShadow: '0 0 40px 40px rgba(15, 21, 11, 0.6)' },
  stop: { minHeight: 54, justifyContent: 'center', paddingHorizontal: 30, borderRadius: 27, backgroundColor: '#eef2ea', marginTop: 14 },
  stopText: { color: '#18210f', fontSize: 18, fontWeight: '600' },
  help: { minHeight: 48, justifyContent: 'center', marginTop: 4 },
  small: { color: '#eef2ea', fontSize: 16, lineHeight: 23, textAlign: 'center' },
  number: { color: '#e9c46a', fontWeight: '700' },
});
