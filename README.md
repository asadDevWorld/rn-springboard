# rn-springboard

[![npm](https://img.shields.io/npm/v/@asaddevworld/springboard)](https://www.npmjs.com/package/@asaddevworld/springboard)

An iOS-style home screen for React Native. Pages of app icons, a dock and page dots. Long-press any icon to enter edit mode: every icon wiggles, remove badges appear, and the icon lifts under your finger. Drag to reorder, drop into the dock, hold at the screen edge to flip pages, or hold over another icon to fold both into a folder that opens over a blur. You own the layout: pass it in, get every change back, persist it however you like.



<a href="https://github.com/asadDevWorld/rn-springboard/blob/main/docs/demo.mp4"><img src="https://raw.githubusercontent.com/asadDevWorld/rn-springboard/main/docs/demo.gif" width="300" alt="rn-springboard demo" /></a>



_Demo recorded on the iOS Simulator from the example app, shown at 2x speed. Full video: [docs/demo.mp4](docs/demo.mp4)._

## Install

```bash
npm install @asaddevworld/springboard react-native-reanimated react-native-worklets react-native-gesture-handler react-native-safe-area-context expo-blur expo-linear-gradient
```

With Expo:

```bash
npx expo install @asaddevworld/springboard react-native-reanimated react-native-worklets react-native-gesture-handler react-native-safe-area-context expo-blur expo-linear-gradient
```

Requires React Native 0.76 or newer, Reanimated 4, Gesture Handler 3, and Expo modules (for `expo-blur` and `expo-linear-gradient`). Follow their installation guides once (Babel plugin for Worklets, `GestureHandlerRootView` at the root).

## Setup

`Springboard` fills the screen and reads the safe area insets, so wrap the app once:

```tsx
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Home />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
```

## Usage

Describe the layout: pages of items (row by row) and a dock. An item is an app or a folder of apps.

```tsx
import { Springboard, type SpringboardLayout } from '@asaddevworld/springboard';

const layout: SpringboardLayout = {
  pages: [
    [
      { kind: 'app', id: 'mail', label: 'Mail', glyph: '✉︎', color: ['#3B82F6', '#1D4ED8'] },
      { kind: 'app', id: 'maps', label: 'Maps', glyph: '➤', color: ['#22C55E', '#15803D'] },
      {
        kind: 'folder',
        id: 'tools',
        label: 'Tools',
        apps: [{ kind: 'app', id: 'notes', label: 'Notes', color: '#FACC15' }],
      },
    ],
  ],
  dock: [{ kind: 'app', id: 'phone', label: 'Phone', glyph: '✆', color: '#22C55E' }],
};

function Home() {
  return (
    <Springboard
      defaultLayout={layout}
      onLayoutChange={(next) => save(next)}
      onAppPress={(app) => open(app.id)}
    />
  );
}
```

Controlled, with persistence, a Reset button and haptics (this is what the example app does):

```tsx
import * as Haptics from 'expo-haptics';

function Home() {
  const [layout, setLayout] = useState<SpringboardLayout>(saved ?? DEFAULT_LAYOUT);

  const change = (next: SpringboardLayout) => {
    setLayout(next);
    AsyncStorage.setItem('layout', JSON.stringify(next));
  };

  return (
    <Springboard
      layout={layout}
      onLayoutChange={change}
      onReset={() => change(DEFAULT_LAYOUT)}
      haptics={(event) =>
        Haptics.impactAsync(
          event === 'lift' || event === 'fold'
            ? Haptics.ImpactFeedbackStyle.Medium
            : Haptics.ImpactFeedbackStyle.Light
        )
      }
    />
  );
}
```

Draw your own icons (images, SVG, anything). `size` is the tile size, including the small tiles inside a folder:

```tsx
<Springboard
  defaultLayout={layout}
  renderIcon={({ app, size }) => (
    <Image source={icons[app.id]} style={{ width: size, height: size, borderRadius: size * 0.23 }} />
  )}
/>
```

## API

### `<Springboard />`

| prop | type | default | description |
|---|---|---|---|
| `layout` | `SpringboardLayout` | | Controlled layout. Pair it with `onLayoutChange`. |
| `defaultLayout` | `SpringboardLayout` | `{ pages: [[]], dock: [] }` | Starting layout when uncontrolled. |
| `onLayoutChange` | `(layout) => void` | | Called with the new layout after every move, fold, remove or reset. Persist it here. |
| `columns` | `number` | `4` | Icons per row. Also the dock capacity. |
| `rows` | `number` | `6` | Rows per page. A page holds `columns * rows` items. |
| `renderIcon` | `({ app, size }) => ReactNode` | coloured tile with `glyph` | Draw an app tile yourself. |
| `onAppPress` | `(app) => void` | | An app was tapped outside edit mode, on a page, in the dock or in an open folder. |
| `onRemove` | `(item) => void` | | An item was removed with its remove badge. |
| `onReset` | `() => void` | | Shows a Reset button in edit mode. Uncontrolled, the board first restores `defaultLayout`; controlled, set the layout you want here. |
| `haptics` | `(event) => void` | | `'lift'`, `'drop'`, `'fold'` or `'page'`. Hook up expo-haptics or any haptics library. |
| `wallpaperColors` | `string[]` (2 or more) | indigo to navy | Wallpaper gradient, top to bottom. |

### Types

| type | shape |
|---|---|
| `SpringboardApp` | `{ kind: 'app'; id: string; label: string; color: string \| [string, string]; glyph?: string }`. Two colours draw a diagonal gradient. |
| `SpringboardFolder` | `{ kind: 'folder'; id: string; label: string; apps: SpringboardApp[] }` |
| `SpringboardItem` | `SpringboardApp \| SpringboardFolder` |
| `SpringboardLayout` | `{ pages: SpringboardItem[][]; dock: SpringboardItem[] }` |
| `SpringboardSlot` | `{ area: 'page'; page: number; index: number } \| { area: 'dock'; index: number }` |

### Layout helpers

The same pure functions the board uses, handy for editing a layout from your own UI. Each returns a new layout, or the same object when nothing changes.

| function | description |
|---|---|
| `moveItem(layout, from, to, capacity?)` | Move the item at `from` to `to`, shifting the others. Refuses a full target (`capacity` defaults to `{ page: 24, dock: 4 }`). |
| `foldItem(layout, from, onto, folder?)` | Fold the app at `from` into the item at `onto`, making a folder (`folder.id`, `folder.label`, default `'Folder'`) or adding to one. |
| `removeItem(layout, slot)` | Remove the item at a slot. |
| `itemAt(layout, slot)` | Read the item at a slot. |

## Behaviour notes

- Long press (350 ms) lifts an icon and enters edit mode. Tap the background or Done to leave it.
- Release over another icon after holding still for about 300 ms to fold; release anywhere else to move. Folders can't be folded into folders.
- Holding within 28 px of the left or right edge for half a second flips the page. Swiping the background follows the finger and rubber-bands past the first and last page.
- Wiggle is a repeating ±2 degree rotation with a random phase per icon, started on entering edit mode and cancelled on leaving.
- Tapping a folder opens it over a blur; tap outside to close it.

## Run the example

```bash
yarn
yarn example ios
```

The example is the original showcase: two pages of demo apps, a dock of four, the layout saved to AsyncStorage on every change, and expo-haptics wired to the `haptics` callback.

## Credits

Inspired by the iOS home screen demos by Enzo Mangano at reactiive.io. Implemented from scratch for this package.

## License

MIT © Asad Ali
