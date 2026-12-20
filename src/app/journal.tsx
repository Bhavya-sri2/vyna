import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { addPage, loadDraft, loadFeeling, loadPages, removePage, saveDraft, type Page } from '@/lib/journal';

const questions = [
  'What do you want to put down tonight?',
  'What has been sitting on your chest?',
  'What was one small good thing today?',
  'What would you say if nobody was listening?',
  'What do you need right now?',
];

const niceDate = (date: string) => new Date(date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

const COULD_NOT_SAVE = 'Vyna could not save that. Your words are still here, so please try again.';

export default function JournalScreen() {
  const insets = useSafeAreaInsets();
  const [question] = useState(() => questions[Math.floor(Math.random() * questions.length)]);
  const [words, setWords] = useState('');
  const [pages, setPages] = useState<Page[]>([]);
  const [feeling, setFeeling] = useState<string | null>(null);
  const [note, setNote] = useState('');

  useEffect(() => {
    loadPages().then(setPages).catch(() => setNote('Vyna could not open your past pages.'));
    loadFeeling().then(setFeeling).catch(() => {});
    // Only bring the draft back if nothing has been typed yet.
    loadDraft().then((draft) => setWords((now) => now || draft)).catch(() => {});
  }, []);

  const write = (text: string) => {
    setWords(text);
    setNote('');
    saveDraft(text).catch(() => setNote(COULD_NOT_SAVE));
  };

  const keep = async () => {
    const text = words.trim();
    if (!text) return;
    try {
      setPages(await addPage(text, feeling));
      setWords('');
      setNote('Kept.');
      AccessibilityInfo.announceForAccessibility('Your page is kept.');
      await saveDraft('');
    } catch {
      setNote(COULD_NOT_SAVE);
    }
  };

  const letGo = (page: Page) =>
    Alert.alert('Let this page go?', 'It will be gone for good.', [
      { text: 'Keep it', style: 'cancel' },
      {
        text: 'Let it go',
        style: 'destructive',
        onPress: () => removePage(page.id).then(setPages).catch(() => setNote('Vyna could not remove that page. Please try again.')),
      },
    ]);

  return (
    <View style={styles.screen}>
      <Image source={require('@/assets/images/cabin.jpg')} contentFit="cover" style={StyleSheet.absoluteFill} />
      <View style={styles.dim} />

      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          contentContainerStyle={[styles.content, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 28 }]}>
          <Pressable accessibilityRole="button" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={styles.back}>
            <Text style={styles.link}>Back to the fire</Text>
          </Pressable>

          <Text accessibilityRole="header" style={styles.question}>{question}</Text>

          <TextInput
            value={words}
            onChangeText={write}
            multiline
            accessibilityLabel={question}
            placeholder="Write anything you like."
            placeholderTextColor="#6f5f49"
            selectionColor="#8a5a1f"
            textAlignVertical="top"
            style={styles.paper}
          />

          <View style={styles.row}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: !words.trim() }}
              disabled={!words.trim()}
              onPress={keep}
              style={[styles.keep, !words.trim() && styles.faded]}>
              <Text style={styles.keepText}>Keep this page</Text>
            </Pressable>
            <Text accessibilityLiveRegion="polite" style={styles.note}>{note}</Text>
          </View>

          {pages.map((page) => (
            <View key={page.id} style={styles.page}>
              <Text style={styles.date}>{niceDate(page.date) + (page.feeling ? `, feeling ${page.feeling.toLowerCase()}` : '')}</Text>
              <Text style={styles.words}>{page.words}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel={`Let go of the page from ${niceDate(page.date)}`} onPress={() => letGo(page)} style={styles.letGo}>
                <Text style={styles.date}>Let it go</Text>
              </Pressable>
            </View>
          ))}

          <Text style={styles.private}>Your pages stay on this phone. Vyna does not send them anywhere.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#120b06' },
  fill: { flex: 1 },
  dim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(18, 11, 6, 0.68)' },
  content: { paddingHorizontal: 20, width: '100%', maxWidth: 620, alignSelf: 'center' },
  back: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' },
  link: { color: '#e9c46a', fontSize: 17, fontWeight: '600' },
  question: { color: '#eef2ea', fontSize: 26, lineHeight: 33, marginTop: 8, marginBottom: 16 },
  paper: { minHeight: 220, backgroundColor: '#f1e8d2', color: '#33261a', fontSize: 18, lineHeight: 28, borderRadius: 6, padding: 18 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 14, marginBottom: 18 },
  keep: { minHeight: 50, justifyContent: 'center', paddingHorizontal: 22, borderRadius: 25, backgroundColor: '#eef2ea' },
  faded: { opacity: 0.5 },
  keepText: { color: '#1f1409', fontSize: 17, fontWeight: '600' },
  note: { flex: 1, color: '#eef2ea', fontSize: 16 },
  page: { borderTopWidth: 1, borderTopColor: 'rgba(238, 242, 234, 0.25)', paddingTop: 16, paddingBottom: 4 },
  date: { color: '#d8ccb4', fontSize: 15 },
  words: { color: '#eef2ea', fontSize: 18, lineHeight: 27, marginTop: 6 },
  letGo: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  private: { color: '#d8ccb4', fontSize: 15, lineHeight: 22, marginTop: 16 },
});
