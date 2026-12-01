import type { ReactNode } from 'react';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type {
  SpringboardApp,
  SpringboardFolder,
  SpringboardItem,
  SpringboardProps,
} from './types';

export const ICON = 60;
export const CELL_W = 86;
export const CELL_H = 96;

type RenderIcon = SpringboardProps['renderIcon'];

function Swatch({
  color,
  style,
  children,
}: {
  color: SpringboardApp['color'];
  style: StyleProp<ViewStyle>;
  children?: ReactNode;
}) {
  if (typeof color === 'string') {
    return <View style={[style, { backgroundColor: color }]}>{children}</View>;
  }
  return (
    <LinearGradient
      colors={color}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={style}
    >
      {children}
    </LinearGradient>
  );
}

export function AppTile({
  app,
  size = ICON,
  renderIcon,
}: {
  app: SpringboardApp;
  size?: number;
  renderIcon?: RenderIcon;
}) {
  if (renderIcon) {
    return (
      <View style={{ width: size, height: size }}>
        {renderIcon({ app, size })}
      </View>
    );
  }
  return (
    <Swatch
      color={app.color}
      style={[
        styles.tile,
        { width: size, height: size, borderRadius: size * 0.23 },
      ]}
    >
      {app.glyph ? (
        <Text style={[styles.glyph, { fontSize: size * 0.46 }]}>
          {app.glyph}
        </Text>
      ) : null}
    </Swatch>
  );
}

export function FolderTile({
  folder,
  size = ICON,
  renderIcon,
}: {
  folder: SpringboardFolder;
  size?: number;
  renderIcon?: RenderIcon;
}) {
  const mini = (size - 14) / 3;
  return (
    <View
      style={[
        styles.tile,
        styles.folder,
        { width: size, height: size, borderRadius: size * 0.23 },
      ]}
    >
      <View style={styles.folderGrid}>
        {folder.apps.slice(0, 9).map((app) =>
          renderIcon ? (
            <View key={app.id} style={{ width: mini - 2, height: mini - 2 }}>
              {renderIcon({ app, size: mini - 2 })}
            </View>
          ) : (
            <Swatch
              key={app.id}
              color={app.color}
              style={{
                width: mini - 2,
                height: mini - 2,
                borderRadius: mini * 0.25,
              }}
            />
          )
        )}
      </View>
    </View>
  );
}

export function ItemTile({
  item,
  size,
  renderIcon,
}: {
  item: SpringboardItem;
  size?: number;
  renderIcon?: RenderIcon;
}) {
  return item.kind === 'app' ? (
    <AppTile app={item} size={size} renderIcon={renderIcon} />
  ) : (
    <FolderTile folder={item} size={size} renderIcon={renderIcon} />
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  glyph: { color: '#FFFFFF', fontWeight: '700' },
  folder: { backgroundColor: 'rgba(255,255,255,0.28)', padding: 7 },
  folderGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 2 },
});
