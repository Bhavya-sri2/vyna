import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

const walkSheet = require('@/assets/images/girl_walk.webp');
const sittingPicture = require('@/assets/images/girl_sitting.png');

// Every place she can stand, measured on the forest picture.
// "before" is the place she passes on the way there.
const places = {
  tree: { x: 285, y: 1262, before: null },
  water: { x: 420, y: 1278, before: 'tree' },
  rock: { x: 625, y: 1205, before: 'water' },
  stone: { x: 675, y: 1122, before: 'rock' },
  shore: { x: 885, y: 1092, before: 'stone' },
  garden: { x: 912, y: 1046, before: 'shore' },
  lawn: { x: 865, y: 992, before: 'garden' },
  cabin: { x: 800, y: 964, before: 'lawn' },
} as const;

export type Place = keyof typeof places;

const sittingPlaces: Place[] = ['tree', 'water'];

// girl_walk.webp is one wide picture with 17 small ones side by side:
// 16 moments of a walk, then one where she stands still.
const WALK_FRAMES = 16;
const STANDING = 16;
const ALL_FRAMES = 17;
const FRAME_RATIO = 0.3286;

// One full walk cycle is two steps, left and right.
const CYCLE = 1060;

// She looks smaller the further away she is. Higher up the picture means further away.
const heightAt = (y: number) => 62 + (y - 962) * 1.07;

const sitsAt = (place: Place) => sittingPlaces.includes(place);

// The way from a place back to the tree, for example cabin, lawn, garden ... tree.
function wayBack(place: Place) {
  const way: Place[] = [place];
  let before = places[place].before;
  while (before) {
    way.push(before);
    before = places[before].before;
  }
  return way;
}

type Props = {
  scale: number;
  goTo: Place;
  onArrive: (place: Place) => void;
};

export function Girl({ scale, goTo, onArrive }: Props) {
  const reduceMotion = useReducedMotion();
  const at = useRef<Place>('tree');
  const arrived = useRef(onArrive);
  const [girl, setGirl] = useState({ x: places.tree.x as number, y: places.tree.y as number, frame: STANDING, sitting: 1, opacity: 1 });

  useEffect(() => {
    arrived.current = onArrive;
  }, [onArrive]);

  useEffect(() => {
    if (goTo === at.current) return;
    let cancelled = false;

    // Calls draw on every frame with a number that goes from 0 to 1.
    const animate = (milliseconds: number, draw: (progress: number) => void) =>
      new Promise<void>((done) => {
        const start = Date.now();
        const frame = () => {
          if (cancelled) return;
          const progress = Math.min(1, (Date.now() - start) / milliseconds);
          draw(progress);
          if (progress < 1) requestAnimationFrame(frame);
          else done();
        };
        requestAnimationFrame(frame);
      });

    const walk = async () => {
      const road = wayBack(goTo);
      const behind = wayBack(at.current);
      const turn = road.find((place) => behind.includes(place)) ?? 'tree';

      // We only have pictures of her from behind, so she fades when she has to come back.
      if (turn !== at.current || reduceMotion) {
        await animate(500, (p) => setGirl((g) => ({ ...g, opacity: 1 - p })));
        at.current = reduceMotion ? goTo : turn;
        const { x, y } = places[at.current];
        setGirl({ x, y, frame: STANDING, sitting: sitsAt(at.current) ? 1 : 0, opacity: 0 });
        await animate(500, (p) => setGirl((g) => ({ ...g, opacity: p })));
      }

      const ahead = road.slice(0, road.indexOf(at.current)).reverse();
      let walked = 0;

      // Get up first, if she is sitting and has somewhere to go.
      if (ahead.length > 0 && sitsAt(at.current)) {
        await animate(450, (p) => setGirl((g) => ({ ...g, sitting: 1 - p })));
      }

      for (const next of ahead) {
        const from = places[at.current];
        const to = places[next];
        const distance = Math.hypot(to.x - from.x, (to.y - from.y) * 1.6);
        const time = (distance / heightAt((from.y + to.y) / 2)) * 1120;

        await animate(time, (p) => {
          const cycle = ((walked + p * time) / CYCLE) % 1;
          setGirl({
            x: from.x + (to.x - from.x) * p,
            y: from.y + (to.y - from.y) * p,
            frame: Math.floor(cycle * WALK_FRAMES),
            sitting: 0,
            opacity: 1,
          });
        });
        walked += time;
        at.current = next;
      }

      const { x, y } = places[goTo];
      setGirl((g) => ({ ...g, x, y, frame: STANDING, opacity: 1 }));
      if (sitsAt(goTo) && ahead.length > 0) {
        await animate(450, (p) => setGirl((g) => ({ ...g, sitting: p })));
      }
      arrived.current(goTo);
    };

    walk();
    return () => {
      cancelled = true;
    };
  }, [goTo, reduceMotion]);

  // Everything is drawn at one size and then scaled, which keeps the walk smooth.
  const tall = 300 * scale;
  const walkHeight = tall * 1.049;
  const walkWidth = walkHeight * FRAME_RATIO;
  const sitHeight = tall * 0.59;
  const sitWidth = sitHeight * 0.848;

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="A young woman in a soft sweater"
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: girl.x * scale,
        top: girl.y * scale,
        width: 0,
        height: 0,
        opacity: girl.opacity,
        transform: [{ scale: heightAt(girl.y) / 300 }],
      }}>
      <View style={{ position: 'absolute', left: -walkWidth * 0.493, top: -tall * 1.003, width: walkWidth, height: walkHeight, overflow: 'hidden', opacity: 1 - girl.sitting }}>
        <View style={{ position: 'absolute', left: -girl.frame * walkWidth, top: 0, width: walkWidth * ALL_FRAMES, height: walkHeight }}>
          <Image source={walkSheet} contentFit="fill" allowDownscaling={false} style={StyleSheet.absoluteFill} />
          <Image source={walkSheet} contentFit="fill" allowDownscaling={false} tintColor="#1a2410" style={[StyleSheet.absoluteFill, { opacity: 0.2 }]} />
        </View>
      </View>

      <View style={{ position: 'absolute', left: -sitWidth / 2, top: -sitHeight, width: sitWidth, height: sitHeight, opacity: girl.sitting }}>
        <Image source={sittingPicture} style={StyleSheet.absoluteFill} />
        <Image source={sittingPicture} tintColor="#1a2410" style={[StyleSheet.absoluteFill, { opacity: 0.2 }]} />
      </View>
    </View>
  );
}
