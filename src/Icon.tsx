import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { AppIcon, Folder, Item } from './data';

export const ICON = 60;
export const CELL_W = 86;
export const CELL_H = 96;

export function AppTile({ app, size = ICON }: { app: AppIcon; size?: number }) {
  return (
    <LinearGradient colors={app.color} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.tile, { width: size, height: size, borderRadius: size * 0.23 }]}>
      <Text style={[styles.glyph, { fontSize: size * 0.46 }]}>{app.glyph}</Text>
    </LinearGradient>
  );
}

export function FolderTile({ folder, size = ICON }: { folder: Folder; size?: number }) {
  const mini = (size - 14) / 3;
  return (
    <View style={[styles.tile, styles.folder, { width: size, height: size, borderRadius: size * 0.23 }]}>
      <View style={styles.folderGrid}>
        {folder.apps.slice(0, 9).map((app) => (
          <LinearGradient key={app.id} colors={app.color} style={{ width: mini - 2, height: mini - 2, borderRadius: mini * 0.25 }} />
        ))}
      </View>
    </View>
  );
}

export function ItemTile({ item, size }: { item: Item; size?: number }) {
  return item.kind === 'app' ? <AppTile app={item.app} size={size} /> : <FolderTile folder={item.folder} size={size} />;
}

export function itemName(item: Item): string {
  return item.kind === 'app' ? item.app.name : item.folder.name;
}

const styles = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  glyph: { color: '#FFFFFF', fontWeight: '700' },
  folder: { backgroundColor: 'rgba(255,255,255,0.28)', padding: 7 },
  folderGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 2 },
});
