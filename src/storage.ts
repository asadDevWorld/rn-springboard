import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_LAYOUT, type Layout } from './data';

const KEY = 'springboard.layout.v1';

export async function loadLayout(): Promise<Layout> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Layout;
      if (Array.isArray(parsed.pages) && Array.isArray(parsed.dock)) {
        return parsed;
      }
    }
  } catch {
    // fall through to the default
  }
  return DEFAULT_LAYOUT;
}

export function saveLayout(layout: Layout): void {
  AsyncStorage.setItem(KEY, JSON.stringify(layout)).catch(() => undefined);
}
