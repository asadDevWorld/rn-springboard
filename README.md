# Springboard

An iOS-style home screen for React Native, built as a showcase. Pages of app icons, a dock and page dots. Long-press any icon to enter edit mode: every icon wiggles, remove badges appear, and the icon lifts under your finger. Drag to reorder, drop into the dock, hold at the screen edge to flip pages, or hold over another icon to fold both into a folder that opens over a blur. The layout persists between launches.



https://github.com/user-attachments/assets/17ff6163-8e07-470d-86e3-23d4b7b64d79



_Demo recorded on the iOS Simulator: [docs/demo.mp4](docs/demo.mp4)._

## Run it

```bash
npm install
npx expo start
```

Expo SDK 58, React Native 0.88, Reanimated 4, Gesture Handler 3, expo-blur, expo-haptics, AsyncStorage.

## How it works

- `src/useLayout.ts` owns the pages, dock and folders, with `move`, `fold`, `remove` and `reset`, and saves every change to AsyncStorage.
- `src/Home.tsx` lays each page out as absolutely positioned cells. A pan gesture that activates after a long press lifts the icon and drives a ghost that follows the finger on the UI thread; on release the drop point maps to a slot, and a still hold over another icon folds instead of moves.
- Wiggle is a repeating ±2 degree rotation with a random phase per icon, started on entering edit mode and cancelled on leaving.
- Holding within 28 px of a screen edge for half a second flips the page; the pager is a translated row driven by a spring.

## Credits

Inspired by the iOS home screen demos by Enzo Mangano at reactiive.io. Implemented from scratch for this app.

## License

MIT © Asad Ali
