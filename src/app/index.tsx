import { Image } from 'expo-image';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// The forest picture is 1152 wide and 2048 tall.
// Every x, y and height below is measured on that picture.
const PICTURE_WIDTH = 1152;
const PICTURE_HEIGHT = 2048;

// x and y are where the feet touch the ground. ratio is width divided by height.
const characters = [
  { name: 'An owl in a tree', source: require('@/assets/images/owl.png'), x: 292, y: 700, height: 118, ratio: 0.6, flip: false },
  { name: 'A young deer', source: require('@/assets/images/deer.png'), x: 955, y: 1172, height: 165, ratio: 0.994, flip: true },
  { name: 'A fox on a mossy rock', source: require('@/assets/images/fox.png'), x: 905, y: 1228, height: 108, ratio: 1.045, flip: true },
  { name: 'A young woman sitting under the tree', source: require('@/assets/images/girl_sitting.png'), x: 285, y: 1262, height: 226, ratio: 0.848, flip: false },
  { name: 'A white rabbit', source: require('@/assets/images/rabbit_white.png'), x: 300, y: 1452, height: 112, ratio: 1.199, flip: false },
  { name: 'A brown rabbit eating grass', source: require('@/assets/images/rabbit_grazing.png'), x: 965, y: 1552, height: 120, ratio: 1.481, flip: false },
];

export default function ForestScreen() {
  const screen = useWindowDimensions();
  const insets = useSafeAreaInsets();

  // Make the picture big enough to cover the whole screen.
  const scale = Math.max(screen.width / PICTURE_WIDTH, screen.height / PICTURE_HEIGHT);

  return (
    <View style={styles.screen}>
      <View style={{ width: PICTURE_WIDTH * scale, height: PICTURE_HEIGHT * scale }}>
        <Image
          source={require('@/assets/images/forest.jpg')}
          style={StyleSheet.absoluteFill}
          accessible
          accessibilityLabel="A misty forest after rain, with a stream and a small wooden cabin"
        />

        {characters.map((c) => {
          const height = c.height * scale;
          const width = height * c.ratio;
          return (
            <View
              key={c.name}
              accessible
              accessibilityRole="image"
              accessibilityLabel={c.name}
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
      </View>

      <Text style={[styles.title, { top: insets.top + 12 }]}>VYNA</Text>
      <Text style={[styles.question, { bottom: insets.bottom + 32 }]}>Where should she go?</Text>
    </View>
  );
}

const shadow = { textShadowColor: '#000000', textShadowRadius: 8, textShadowOffset: { width: 0, height: 1 } };

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0f150b', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  title: { position: 'absolute', left: 20, color: '#eef2ea', fontSize: 30, letterSpacing: 5, ...shadow },
  question: { position: 'absolute', color: '#eef2ea', fontSize: 20, fontWeight: '600', ...shadow },
});