import type { ReactNode } from 'react';

/** One app icon on the home screen. */
export interface SpringboardApp {
  kind: 'app';
  /** Stable, unique id. */
  id: string;
  /** Name shown under the icon and read by screen readers. */
  label: string;
  /** Tile colour. Two colours draw a top-left to bottom-right gradient. */
  color: string | readonly [string, string];
  /** Optional short text or symbol drawn on the default tile. */
  glyph?: string;
}

/** A folder made by dropping one app onto another. */
export interface SpringboardFolder {
  kind: 'folder';
  id: string;
  label: string;
  apps: SpringboardApp[];
}

export type SpringboardItem = SpringboardApp | SpringboardFolder;

/** Everything on the home screen: pages of items (row by row) and the dock. */
export interface SpringboardLayout {
  pages: SpringboardItem[][];
  dock: SpringboardItem[];
}

/** A position in the layout. */
export type SpringboardSlot =
  | { area: 'page'; page: number; index: number }
  | { area: 'dock'; index: number };

/** How many items fit on one page and in the dock. */
export interface SpringboardCapacity {
  page: number;
  dock: number;
}

/**
 * Moments worth a haptic: `lift` when an icon is picked up, `drop` when it lands in a new slot,
 * `fold` when a folder is made or grows, `page` when the page changes.
 */
export type SpringboardHapticEvent = 'lift' | 'drop' | 'fold' | 'page';

export interface SpringboardIconInfo {
  app: SpringboardApp;
  /** Width and height of the tile in points. */
  size: number;
}

export interface SpringboardProps {
  /** Controlled layout. Pair it with `onLayoutChange`. */
  layout?: SpringboardLayout;
  /** Starting layout when uncontrolled. */
  defaultLayout?: SpringboardLayout;
  /** Called with the new layout after every move, fold, remove or reset. Persist it here. */
  onLayoutChange?: (layout: SpringboardLayout) => void;
  /** Icons per row, also the dock capacity. Default 4. */
  columns?: number;
  /** Rows per page. Default 6. */
  rows?: number;
  /** Draw an app tile yourself (image, SVG, anything). Defaults to a coloured tile with the glyph. */
  renderIcon?: (info: SpringboardIconInfo) => ReactNode;
  /** Called when an app is tapped outside edit mode, on a page, in the dock or in an open folder. */
  onAppPress?: (app: SpringboardApp) => void;
  /** Called after an item is removed with its remove badge. */
  onRemove?: (item: SpringboardItem) => void;
  /**
   * Shows a Reset button in edit mode. When uncontrolled the board first restores `defaultLayout`;
   * when controlled, set the layout you want in this callback.
   */
  onReset?: () => void;
  /** Hook up expo-haptics or any haptics library. */
  haptics?: (event: SpringboardHapticEvent) => void;
  /** Wallpaper gradient, top to bottom. */
  wallpaperColors?: readonly [string, string, ...string[]];
}
