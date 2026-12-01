import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { GestureDetector, useExclusiveGestures, usePanGesture, useTapGesture } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  cancelAnimation,
  runOnJS,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { itemId, type Item, type Layout } from './data';
import { CELL_H, CELL_W, ICON, ItemTile, itemName } from './Icon';
import type { LayoutApi, Slot } from './useLayout';

const { width: W, height: H } = Dimensions.get('window');
const COLS = 4;
const GRID_X = (W - COLS * CELL_W) / 2;
const EDGE = 28;
const EDGE_HOLD = 500;
const FOLD_HOLD = 320;
const SPRING = { damping: 26, stiffness: 300, mass: 1 };
const DOCK_INSET = 16;
const DOCK_H = 86;

interface Props extends LayoutApi {
  topInset: number;
  bottomInset: number;
}

interface Drag {
  slot: Slot;
  item: Item;
}

export function Home({ layout, move, fold, remove, reset, topInset, bottomInset }: Props) {
  const [editing, setEditing] = useState(false);
  const [page, setPage] = useState(0);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [folderOpen, setFolderOpen] = useState<Item | null>(null);
  const gridTop = topInset + 54;
  const dockTop = H - bottomInset - 96;
  const dragX = useSharedValue(0);
  const dragY = useSharedValue(0);
  const dragging = useSharedValue(false);
  const pageSv = useSharedValue(0);

  useEffect(() => {
    pageSv.value = withSpring(page, SPRING);
  }, [page, pageSv]);

  const haptic = useCallback((style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light) => {
    Haptics.impactAsync(style).catch(() => undefined);
  }, []);

  const slotAt = useCallback(
    (x: number, y: number, currentPage: number): Slot | null => {
      if (y >= dockTop - 10) {
        const i = Math.floor((x - GRID_X) / CELL_W);
        return { area: 'dock', index: Math.max(0, Math.min(layout.dock.length, i)) };
      }
      const col = Math.floor((x - GRID_X) / CELL_W);
      const row = Math.floor((y - gridTop) / CELL_H);
      if (col < 0 || col >= COLS || row < 0) {
        return null;
      }
      const index = row * COLS + col;
      return { area: 'page', page: currentPage, index: Math.min(index, layout.pages[currentPage]?.length ?? 0) };
    },
    [dockTop, gridTop, layout]
  );

  const endDrag = useCallback(
    (x: number, y: number, holdOnItem: boolean) => {
      if (!drag) {
        return;
      }
      const target = slotAt(x, y, page);
      if (target) {
        const occupant = target.area === 'dock' ? layout.dock[target.index] : layout.pages[page]?.[target.index];
        const same = occupant && itemId(occupant) === itemId(drag.item);
        if (holdOnItem && occupant && !same && drag.item.kind === 'app') {
          fold(drag.slot, target);
          haptic(Haptics.ImpactFeedbackStyle.Medium);
        } else if (!same) {
          move(drag.slot, target);
          haptic();
        }
      }
      setDrag(null);
    },
    [drag, slotAt, page, layout, fold, move, haptic]
  );

  // Gesture worklets keep the callback they were built with; read the latest one through a ref.
  const endDragRef = useRef(endDrag);
  endDragRef.current = endDrag;
  const onDrop = useCallback((x: number, y: number, held: boolean) => endDragRef.current(x, y, held), []);

  const flipPage = useCallback(
    (dir: 1 | -1) => {
      setPage((p) => {
        const next = Math.max(0, Math.min(layout.pages.length - 1, p + dir));
        if (next !== p) {
          haptic();
        }
        return next;
      });
    },
    [layout.pages.length, haptic]
  );

  const backgroundTap = useTapGesture({
    onDeactivate: () => {
      'worklet';
      if (!dragging.value) {
        runOnJS(setEditing)(false);
      }
    },
  });

  const pageCount = layout.pages.length;
  const pageStart = useSharedValue(0);
  const settlePage = useCallback(
    (target: number) => {
      if (target !== page) {
        haptic();
      }
      setPage(target);
    },
    [page, haptic]
  );
  const pagePan = usePanGesture({
    activeOffsetX: [-14, 14],
    failOffsetY: [-20, 20],
    onActivate: () => {
      'worklet';
      pageStart.value = Math.round(pageSv.value);
    },
    onUpdate: (e) => {
      'worklet';
      if (dragging.value) {
        return;
      }
      const raw = pageStart.value - e.translationX / W;
      // Rubber-band past the first and last page.
      const min = 0;
      const max = pageCount - 1;
      pageSv.value = raw < min ? min - (min - raw) * 0.3 : raw > max ? max + (raw - max) * 0.3 : raw;
    },
    onDeactivate: (e) => {
      'worklet';
      if (dragging.value) {
        return;
      }
      let target = pageStart.value;
      if (e.translationX < -60 || e.velocityX < -500) {
        target += 1;
      } else if (e.translationX > 60 || e.velocityX > 500) {
        target -= 1;
      }
      target = Math.max(0, Math.min(pageCount - 1, target));
      pageSv.value = withSpring(target, SPRING);
      runOnJS(settlePage)(target);
    },
  });

  const rootGesture = useExclusiveGestures(pagePan, backgroundTap);

  const pagerStyle = useAnimatedStyle(() => ({ transform: [{ translateX: -pageSv.value * W }] }));

  return (
    <View style={styles.root}>
      <LinearGradient colors={['#1E1B4B', '#0F172A', '#020617']} style={StyleSheet.absoluteFill} />
      <GestureDetector gesture={rootGesture}>
        <View style={StyleSheet.absoluteFill}>
          <Animated.View style={[styles.pager, pagerStyle]}>
            {layout.pages.map((items, p) => (
              <View key={p} style={[styles.page, { paddingTop: gridTop }]}>
                {items.map((item, index) => (
                  <Cell
                    key={`page-${p}-${index}`}
                    item={item}
                    slot={{ area: 'page', page: p, index }}
                    editing={editing}
                    hidden={drag !== null && itemId(drag.item) === itemId(item)}
                    x={GRID_X + (index % COLS) * CELL_W}
                    y={gridTop + Math.floor(index / COLS) * CELL_H}
                    onLongPress={(slot) => {
                      setEditing(true);
                      setDrag({ slot, item });
                      haptic(Haptics.ImpactFeedbackStyle.Medium);
                    }}
                    onPress={() => {
                      if (item.kind === 'folder') {
                        setFolderOpen(item);
                      }
                    }}
                    onRemove={() => remove({ area: 'page', page: p, index })}
                    dragX={dragX}
                    dragY={dragY}
                    dragging={dragging}
                    onDrop={onDrop}
                    onEdgeHold={flipPage}
                  />
                ))}
              </View>
            ))}
          </Animated.View>
          <View style={[styles.dots, { top: dockTop - 26 }]}>
            {layout.pages.map((_, p) => (
              <View key={p} style={[styles.dot, p === page && styles.dotActive]} />
            ))}
          </View>
          <BlurView intensity={40} tint="dark" style={[styles.dock, { top: dockTop, paddingHorizontal: GRID_X - 8 }]}>
            {layout.dock.map((item, index) => (
              <Cell
                key={`dock-${index}`}
                item={item}
                slot={{ area: 'dock', index }}
                editing={editing}
                hidden={drag !== null && itemId(drag.item) === itemId(item)}
                x={GRID_X - DOCK_INSET + index * CELL_W}
                y={(DOCK_H - ICON) / 2}
                inDock
                onLongPress={(slot) => {
                  setEditing(true);
                  setDrag({ slot, item });
                  haptic(Haptics.ImpactFeedbackStyle.Medium);
                }}
                onPress={() => {
                  if (item.kind === 'folder') {
                    setFolderOpen(item);
                  }
                }}
                onRemove={() => remove({ area: 'dock', index })}
                dragX={dragX}
                dragY={dragY}
                dragging={dragging}
                onDrop={onDrop}
                onEdgeHold={flipPage}
              />
            ))}
          </BlurView>
          {editing ? (
            <View style={[styles.editBar, { top: topInset + 8 }]}>
              <Pressable onPress={reset} style={styles.editButton}>
                <Text style={styles.editText}>Reset</Text>
              </Pressable>
              <Pressable onPress={() => setEditing(false)} style={[styles.editButton, styles.done]}>
                <Text style={[styles.editText, styles.doneText]}>Done</Text>
              </Pressable>
            </View>
          ) : null}
          {drag ? <Ghost item={drag.item} dragX={dragX} dragY={dragY} /> : null}
        </View>
      </GestureDetector>
      {folderOpen && folderOpen.kind === 'folder' ? (
        <FolderSheet folder={folderOpen.folder} onClose={() => setFolderOpen(null)} />
      ) : null}
    </View>
  );
}

interface CellProps {
  item: Item;
  slot: Slot;
  editing: boolean;
  hidden: boolean;
  x: number;
  y: number;
  inDock?: boolean;
  onLongPress: (slot: Slot) => void;
  onPress: () => void;
  onRemove: () => void;
  dragX: SharedValue<number>;
  dragY: SharedValue<number>;
  dragging: SharedValue<boolean>;
  onDrop: (x: number, y: number, holdOnItem: boolean) => void;
  onEdgeHold: (dir: 1 | -1) => void;
}

function Cell({ item, slot, editing, hidden, x, y, inDock, onLongPress, onPress, onRemove, dragX, dragY, dragging, onDrop, onEdgeHold }: CellProps) {
  const wiggle = useSharedValue(0);
  const scale = useSharedValue(1);
  const stillSince = useSharedValue(0);
  const lastX = useSharedValue(0);
  const lastY = useSharedValue(0);
  const edgeSince = useSharedValue(0);
  const phase = useMemo(() => Math.random() * Math.PI * 2, []);

  useEffect(() => {
    if (editing) {
      wiggle.value = withRepeat(
        withSequence(
          withTiming(-2, { duration: 120 + phase * 8, easing: Easing.inOut(Easing.sin) }),
          withTiming(2, { duration: 120 + phase * 8, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      );
    } else {
      cancelAnimation(wiggle);
      wiggle.value = withTiming(0, { duration: 120 });
    }
  }, [editing, wiggle, phase]);

  // Worklets keep the closures they were built with, so read the latest slot and handlers via a ref.
  const latest = useRef({ slot, onLongPress, onPress });
  latest.current = { slot, onLongPress, onPress };
  const start = useCallback(() => latest.current.onLongPress(latest.current.slot), []);
  const press = useCallback(() => latest.current.onPress(), []);

  const pan = usePanGesture({
    activateAfterLongPress: 350,
    onActivate: (e) => {
      'worklet';
      dragging.value = true;
      dragX.value = e.absoluteX;
      dragY.value = e.absoluteY;
      lastX.value = e.absoluteX;
      lastY.value = e.absoluteY;
      stillSince.value = Date.now();
      edgeSince.value = 0;
      scale.value = withSpring(1.15, SPRING);
      runOnJS(start)();
    },
    onUpdate: (e) => {
      'worklet';
      dragX.value = e.absoluteX;
      dragY.value = e.absoluteY;
      const moved = Math.hypot(e.absoluteX - lastX.value, e.absoluteY - lastY.value);
      if (moved > 6) {
        stillSince.value = Date.now();
        lastX.value = e.absoluteX;
        lastY.value = e.absoluteY;
      }
      const atEdge = e.absoluteX < EDGE || e.absoluteX > W - EDGE;
      if (atEdge) {
        if (edgeSince.value === 0) {
          edgeSince.value = Date.now();
        } else if (Date.now() - edgeSince.value > EDGE_HOLD) {
          edgeSince.value = Date.now() + 100000;
          runOnJS(onEdgeHold)(e.absoluteX < EDGE ? -1 : 1);
        }
      } else {
        edgeSince.value = 0;
      }
    },
    onFinalize: (e) => {
      'worklet';
      const held = Date.now() - stillSince.value > FOLD_HOLD;
      dragging.value = false;
      scale.value = withSpring(1, SPRING);
      runOnJS(onDrop)(e.absoluteX, e.absoluteY, held);
    },
  });

  const tap = useTapGesture({
    onDeactivate: () => {
      'worklet';
      runOnJS(press)();
    },
  });

  const gesture = useExclusiveGestures(pan, tap);

  const style = useAnimatedStyle(() => ({
    transform: [{ rotateZ: `${wiggle.value}deg` }, { scale: scale.value }],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.cell, { left: x, top: y }, hidden && styles.hidden, style]} accessible accessibilityLabel={itemName(item)} accessibilityRole="button">
        <ItemTile item={item} />
        {!inDock ? <Text style={styles.label} numberOfLines={1}>{itemName(item)}</Text> : null}
        {editing ? (
          <Pressable onPress={onRemove} style={styles.remove} hitSlop={8} accessibilityLabel={`Remove ${itemName(item)}`}>
            <Text style={styles.removeText}>−</Text>
          </Pressable>
        ) : null}
      </Animated.View>
    </GestureDetector>
  );
}

function Ghost({ item, dragX, dragY }: { item: Item; dragX: SharedValue<number>; dragY: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: dragX.value - ICON / 2 }, { translateY: dragY.value - ICON / 2 }, { scale: 1.15 }],
  }));
  return (
    <Animated.View style={[styles.ghost, style]} pointerEvents="none">
      <ItemTile item={item} />
    </Animated.View>
  );
}

function FolderSheet({ folder, onClose }: { folder: { name: string; apps: { id: string; name: string; glyph: string; color: [string, string] }[] }; onClose: () => void }) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withSpring(1, SPRING);
  }, [progress]);
  const style = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: 0.6 + progress.value * 0.4 }],
  }));
  const backdrop = useAnimatedStyle(() => ({ opacity: progress.value }));
  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, backdrop]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close folder">
          <BlurView intensity={50} tint="dark" style={StyleSheet.absoluteFill} />
        </Pressable>
      </Animated.View>
      <Animated.View style={[styles.folderSheet, style]} pointerEvents="box-none">
        <Text style={styles.folderName}>{folder.name}</Text>
        <View style={styles.folderGrid}>
          {folder.apps.map((app) => (
            <View key={app.id} style={styles.folderCell}>
              <ItemTile item={{ kind: 'app', app }} />
              <Text style={styles.label} numberOfLines={1}>{app.name}</Text>
            </View>
          ))}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0B0C10' },
  pager: { flexDirection: 'row', width: W * 4, height: '100%' },
  page: { width: W, height: '100%' },
  cell: { position: 'absolute', width: CELL_W, height: CELL_H, alignItems: 'center' },
  hidden: { opacity: 0 },
  label: { color: '#FFFFFF', fontSize: 11, marginTop: 6, maxWidth: CELL_W - 8, textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 4 },
  remove: { position: 'absolute', left: 4, top: -6, width: 22, height: 22, borderRadius: 11, backgroundColor: '#E5E7EB', alignItems: 'center', justifyContent: 'center' },
  removeText: { color: '#111827', fontWeight: '800', fontSize: 16, lineHeight: 18 },
  ghost: { position: 'absolute', left: 0, top: 0, width: ICON, height: ICON, shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 14, shadowOffset: { width: 0, height: 8 } },
  dots: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.35)' },
  dotActive: { backgroundColor: '#FFFFFF' },
  dock: { position: 'absolute', left: DOCK_INSET, right: DOCK_INSET, height: DOCK_H, borderRadius: 30, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.12)' },
  editBar: { position: 'absolute', right: 16, flexDirection: 'row', gap: 8 },
  editButton: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.15)' },
  editText: { color: '#FFFFFF', fontWeight: '600' },
  done: { backgroundColor: '#FFFFFF' },
  doneText: { color: '#111827' },
  folderSheet: { position: 'absolute', left: 32, right: 32, top: H * 0.26, borderRadius: 32, backgroundColor: 'rgba(255,255,255,0.18)', padding: 20 },
  folderName: { color: '#FFFFFF', fontSize: 18, fontWeight: '700', textAlign: 'center', marginBottom: 14 },
  folderGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  folderCell: { width: 86, alignItems: 'center', marginBottom: 10 },
});
