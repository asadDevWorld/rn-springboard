import { describe, expect, it } from '@jest/globals';
import { foldItem, itemAt, moveItem, removeItem } from '../layout';
import type { SpringboardApp, SpringboardLayout } from '../types';

const app = (id: string): SpringboardApp => ({
  kind: 'app',
  id,
  label: id,
  color: '#000000',
});

const ids = (items: { id: string }[] | undefined) =>
  (items ?? []).map((i) => i.id);

function makeLayout(): SpringboardLayout {
  return {
    pages: [
      [app('a'), app('b'), app('c')],
      [app('d'), app('e')],
    ],
    dock: [app('x'), app('y')],
  };
}

describe('itemAt', () => {
  it('reads pages and the dock', () => {
    const layout = makeLayout();
    expect(itemAt(layout, { area: 'page', page: 1, index: 1 })?.id).toBe('e');
    expect(itemAt(layout, { area: 'dock', index: 0 })?.id).toBe('x');
    expect(itemAt(layout, { area: 'page', page: 5, index: 0 })).toBeUndefined();
  });
});

describe('moveItem', () => {
  it('reorders within a page without mutating the input', () => {
    const layout = makeLayout();
    const next = moveItem(
      layout,
      { area: 'page', page: 0, index: 0 },
      { area: 'page', page: 0, index: 2 }
    );
    expect(ids(next.pages[0])).toEqual(['b', 'c', 'a']);
    expect(ids(layout.pages[0])).toEqual(['a', 'b', 'c']);
  });

  it('moves from a page into the dock', () => {
    const next = moveItem(
      makeLayout(),
      { area: 'page', page: 1, index: 0 },
      { area: 'dock', index: 1 }
    );
    expect(ids(next.dock)).toEqual(['x', 'd', 'y']);
    expect(ids(next.pages[1])).toEqual(['e']);
  });

  it('refuses a full dock', () => {
    const layout = makeLayout();
    const next = moveItem(
      layout,
      { area: 'page', page: 0, index: 0 },
      { area: 'dock', index: 0 },
      { page: 24, dock: 2 }
    );
    expect(next).toBe(layout);
  });

  it('appends when the target index is past the end', () => {
    const next = moveItem(
      makeLayout(),
      { area: 'dock', index: 0 },
      { area: 'page', page: 1, index: 99 }
    );
    expect(ids(next.pages[1])).toEqual(['d', 'e', 'x']);
  });
});

describe('foldItem', () => {
  it('makes a folder from two apps', () => {
    const next = foldItem(
      makeLayout(),
      { area: 'page', page: 0, index: 1 },
      { area: 'page', page: 0, index: 0 },
      { id: 'f1' }
    );
    const folder = next.pages[0]?.[0];
    expect(folder).toMatchObject({ kind: 'folder', id: 'f1', label: 'Folder' });
    expect(folder?.kind === 'folder' ? ids(folder.apps) : []).toEqual([
      'a',
      'b',
    ]);
    expect(ids(next.pages[0])).toEqual(['f1', 'c']);
  });

  it('adds to an existing folder and ignores folding a folder', () => {
    const once = foldItem(
      makeLayout(),
      { area: 'page', page: 0, index: 1 },
      { area: 'page', page: 0, index: 0 },
      { id: 'f1' }
    );
    const twice = foldItem(
      once,
      { area: 'dock', index: 0 },
      { area: 'page', page: 0, index: 0 }
    );
    const folder = twice.pages[0]?.[0];
    expect(folder?.kind === 'folder' ? ids(folder.apps) : []).toEqual([
      'a',
      'b',
      'x',
    ]);
    expect(ids(twice.dock)).toEqual(['y']);
    const refused = foldItem(
      twice,
      { area: 'page', page: 0, index: 0 },
      { area: 'page', page: 0, index: 1 }
    );
    expect(refused).toBe(twice);
  });
});

describe('removeItem', () => {
  it('removes the item at a slot', () => {
    const next = removeItem(makeLayout(), { area: 'dock', index: 1 });
    expect(ids(next.dock)).toEqual(['x']);
  });

  it('returns the same layout for an empty slot', () => {
    const layout = makeLayout();
    expect(removeItem(layout, { area: 'page', page: 1, index: 9 })).toBe(
      layout
    );
  });
});
