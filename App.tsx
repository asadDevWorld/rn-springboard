import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home } from './src/Home';
import { useLayout } from './src/useLayout';

function Root() {
  const insets = useSafeAreaInsets();
  const api = useLayout();
  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      {api.ready ? <Home {...api} topInset={insets.top} bottomInset={insets.bottom} /> : null}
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

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: '#0B0C10' } });
