import type {
  SpringboardCapacity,
  SpringboardItem,
  SpringboardLayout,
  SpringboardSlot,
} from './types';

export const DEFAULT_COLUMNS = 4;
export const DEFAULT_ROWS = 6;
export const EMPTY_LAYOUT: SpringboardLayout = { pages: [[]], dock: [] };

/** Read the item at a slot, if any. */
export function itemAt(
  layout: SpringboardLayout,
  slot: SpringboardSlot
): SpringboardItem | undefined {
  return slot.area === 'dock'
    ? layout.dock[slot.index]
    : layout.pages[slot.page]?.[slot.index];
}

function copy(layout: SpringboardLayout): SpringboardLayout {
  return {
    pages: layout.pages.map((p) => p.slice()),
    dock: layout.dock.slice(),
  };
}

function listFor(layout: SpringboardLayout, slot: SpringboardSlot) {
  return slot.area === 'dock' ? layout.dock : layout.pages[slot.page];
}

/**
 * Move the item at `from` so it lands at `to`, shifting the others. Returns the same layout
 * when there is nothing to move or the target is full.
 */
export function moveItem(
  layout: SpringboardLayout,
  from: SpringboardSlot,
  to: SpringboardSlot,
  capacity: SpringboardCapacity = {
    page: DEFAULT_COLUMNS * DEFAULT_ROWS,
    dock: DEFAULT_COLUMNS,
  }
): SpringboardLayout {
  const item = itemAt(layout, from);
  if (!item) {
    return layout;
  }
  const next = copy(layout);
  const source = listFor(next, from);
  const target = listFor(next, to);
  if (!source || !target) {
    return layout;
  }
  source.splice(from.index, 1);
  const max = to.area === 'dock' ? capacity.dock : capacity.page;
  if (target.length >= max) {
    return layout;
  }
  target.splice(Math.min(to.index, target.length), 0, item);
  return next;
}

/**
 * Fold the app at `from` into the item at `onto`, making a folder or adding to one. Returns the
 * same layout when `from` is a folder, either slot is empty, or both are the same item.
 */
export function foldItem(
  layout: SpringboardLayout,
  from: SpringboardSlot,
  onto: SpringboardSlot,
  folder: { id?: string; label?: string } = {}
): SpringboardLayout {
  const moving = itemAt(layout, from);
  const host = itemAt(layout, onto);
  if (!moving || !host || moving.id === host.id || moving.kind === 'folder') {
    return layout;
  }
  const next = copy(layout);
  const hostList = listFor(next, onto);
  const sourceList = listFor(next, from);
  if (!hostList || !sourceList) {
    return layout;
  }
  hostList[onto.index] =
    host.kind === 'folder'
      ? { ...host, apps: [...host.apps, moving] }
      : {
          kind: 'folder',
          id: folder.id ?? `folder-${Date.now()}`,
          label: folder.label ?? 'Folder',
          apps: [host, moving],
        };
  sourceList.splice(from.index, 1);
  return next;
}

/** Remove the item at a slot. */
export function removeItem(
  layout: SpringboardLayout,
  slot: SpringboardSlot
): SpringboardLayout {
  if (!itemAt(layout, slot)) {
    return layout;
  }
  const next = copy(layout);
  listFor(next, slot)?.splice(slot.index, 1);
  return next;
}
