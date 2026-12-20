import AsyncStorage from '@react-native-async-storage/async-storage';

// Everything here is kept on this phone only. Nothing is sent anywhere.
const PAGES = 'vyna.pages';
const DRAFT = 'vyna.draft';
const FEELING = 'vyna.feeling';

export type Page = {
  id: string;
  date: string;
  words: string;
  feeling: string | null;
};

export async function loadPages(): Promise<Page[]> {
  const saved = await AsyncStorage.getItem(PAGES);
  return saved ? JSON.parse(saved) : [];
}

// The newest page always comes first.
export async function addPage(words: string, feeling: string | null): Promise<Page[]> {
  const now = new Date();
  const page: Page = { id: String(now.getTime()), date: now.toISOString(), words, feeling };
  const pages = [page, ...(await loadPages())];
  await AsyncStorage.setItem(PAGES, JSON.stringify(pages));
  return pages;
}

export async function removePage(id: string): Promise<Page[]> {
  const pages = (await loadPages()).filter((page) => page.id !== id);
  await AsyncStorage.setItem(PAGES, JSON.stringify(pages));
  return pages;
}

// Words that are not finished yet, so closing the app never loses them.
export const loadDraft = async () => (await AsyncStorage.getItem(DRAFT)) ?? '';
export const saveDraft = (words: string) => AsyncStorage.setItem(DRAFT, words);

// How the person feels today. Yesterday's answer does not count.
export async function loadFeeling(): Promise<string | null> {
  const saved = await AsyncStorage.getItem(FEELING);
  if (!saved) return null;
  const { day, feeling } = JSON.parse(saved);
  return day === new Date().toDateString() ? feeling : null;
}

export const saveFeeling = (feeling: string) =>
  AsyncStorage.setItem(FEELING, JSON.stringify({ day: new Date().toDateString(), feeling }));
