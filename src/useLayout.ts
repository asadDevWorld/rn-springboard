import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_LAYOUT, itemId, type Item, type Layout } from './data';
import { loadLayout, saveLayout } from './storage';

export type Slot = { area: 'page'; page: number; index: number } | { area: 'dock'; index: number };

export interface LayoutApi {
  layout: Layout;
  ready: boolean;
  /** Move the item at `from` so it lands at `to`, shifting the others. */
  move: (from: Slot, to: Slot) => void;
  /** Fold the item at `from` into the item at `onto`, making or extending a folder. */
  fold: (from: Slot, onto: Slot) => void;
  remove: (slot: Slot) => void;
  reset: () => void;
}

const PAGE_CAPACITY = 24;
const DOCK_CAPACITY = 4;

function read(layout: Layout, slot: Slot): Item | undefined {
  return slot.area === 'dock' ? layout.dock[slot.index] : layout.pages[slot.page]?.[slot.index];
}

function listFor(layout: Layout, slot: Slot): Item[] {
  return slot.area === 'dock' ? layout.dock : (layout.pages[slot.page] ?? []);
}

export function useLayout(): LayoutApi {
  const [layout, setLayout] = useState<Layout>(DEFAULT_LAYOUT);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    loadLayout().then((l) => {
      setLayout(l);
      setReady(true);
    });
  }, []);

  const commit = useCallback((next: Layout) => {
    setLayout(next);
    saveLayout(next);
  }, []);

  const move = useCallback(
    (from: Slot, to: Slot) => {
      setLayout((prev) => {
        const item = read(prev, from);
        if (!item) {
          return prev;
        }
        const pages = prev.pages.map((p) => p.slice());
        let dock = prev.dock.slice();
        const source = from.area === 'dock' ? dock : pages[from.page]!;
        source.splice(from.index, 1);
        const target = to.area === 'dock' ? dock : pages[to.page]!;
        const capacity = to.area === 'dock' ? DOCK_CAPACITY : PAGE_CAPACITY;
        if (target.length >= capacity) {
          return prev;
        }
        target.splice(Math.min(to.index, target.length), 0, item);
        const next = { pages, dock };
        saveLayout(next);
        return next;
      });
    },
    []
  );

  const fold = useCallback((from: Slot, onto: Slot) => {
    setLayout((prev) => {
      const moving = read(prev, from);
      const host = read(prev, onto);
      if (!moving || !host || itemId(moving) === itemId(host) || moving.kind === 'folder') {
        return prev;
      }
      const pages = prev.pages.map((p) => p.slice());
      const dock = prev.dock.slice();
      const hostList = onto.area === 'dock' ? dock : pages[onto.page]!;
      const folder = host.kind === 'folder' ? { ...host.folder, apps: [...host.folder.apps, moving.app] } : { id: `folder-${Date.now()}`, name: 'Folder', apps: [host.app, moving.app] };
      hostList[onto.index] = { kind: 'folder', folder };
      const sourceList = from.area === 'dock' ? dock : pages[from.page]!;
      sourceList.splice(from.index, 1);
      const next = { pages, dock };
      saveLayout(next);
      return next;
    });
  }, []);

  const remove = useCallback((slot: Slot) => {
    setLayout((prev) => {
      const pages = prev.pages.map((p) => p.slice());
      const dock = prev.dock.slice();
      listFor({ pages, dock }, slot).splice(slot.index, 1);
      const next = { pages, dock };
      saveLayout(next);
      return next;
    });
  }, []);

  const reset = useCallback(() => commit(DEFAULT_LAYOUT), [commit]);

  return { layout, ready, move, fold, remove, reset };
}
