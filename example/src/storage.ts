import AsyncStorage from '@react-native-async-storage/async-storage';
import type { SpringboardLayout } from '@asaddevworld/springboard';
import { DEFAULT_LAYOUT } from './data';

// v2: items are flat ({ kind, id, label, ... }) since the move to the library.
const KEY = 'springboard.layout.v2';

export async function loadLayout(): Promise<SpringboardLayout> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SpringboardLayout;
      if (Array.isArray(parsed.pages) && Array.isArray(parsed.dock)) {
        return parsed;
      }
    }
  } catch {
    // fall through to the default
  }
  return DEFAULT_LAYOUT;
}

export function saveLayout(layout: SpringboardLayout): void {
  AsyncStorage.setItem(KEY, JSON.stringify(layout)).catch(() => undefined);
}
