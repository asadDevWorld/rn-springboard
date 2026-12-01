import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  Springboard,
  type SpringboardHapticEvent,
  type SpringboardLayout,
} from '@asaddevworld/springboard';
import { DEFAULT_LAYOUT } from './data';
import { loadLayout, saveLayout } from './storage';

function haptics(event: SpringboardHapticEvent) {
  const style =
    event === 'lift' || event === 'fold'
      ? Haptics.ImpactFeedbackStyle.Medium
      : Haptics.ImpactFeedbackStyle.Light;
  Haptics.impactAsync(style).catch(() => undefined);
}

function Root() {
  const [layout, setLayout] = useState<SpringboardLayout | null>(null);

  useEffect(() => {
    loadLayout().then(setLayout);
  }, []);

  const change = useCallback((next: SpringboardLayout) => {
    setLayout(next);
    saveLayout(next);
  }, []);

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      {layout ? (
        <Springboard
          layout={layout}
          onLayoutChange={change}
          onReset={() => change(DEFAULT_LAYOUT)}
          haptics={haptics}
        />
      ) : null}
    </View>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <Root />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0B0C10' },
});
