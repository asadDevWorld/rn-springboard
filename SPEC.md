# springboard: behaviour spec

Written from the behaviour of three earlier demos (an iOS home grid with drag and wiggle, a bouncy home
screen, and shake-to-delete) and from what a home-screen showcase needs. Built from this document.

## Goal

A home screen like iOS: pages of app icons in a 4-column grid, a dock, page dots. Long-press any icon to
enter edit mode: every icon wiggles, shows a remove badge, and can be dragged to reorder within the page,
into the dock, or across pages by holding at the edge. Drop one icon onto another to make a folder (a
rounded tile with a 3x3 mini grid) that opens over a blur. Tap outside or press Done to leave edit mode.
Layout persists.

## Screens

1. Home: pager of 2 pages, 4 x 6 grid, dock of 4, page dots, wallpaper gradient.
2. Edit mode: wiggle animation (rotateZ ±2 degrees at ~8 Hz, phase per icon), remove badges, Done button.
3. Folder: opens with a spring from the tile into a centered sheet over a BlurView; icons inside are
   tappable; tap outside closes it.

## Gestures

Long press 350 ms on an icon enters edit mode and lifts that icon (scale 1.15, shadow). Drag moves it
with the finger; other icons slide into place as the dragged icon's centre crosses their slots. Holding
within 24 px of the left or right edge for 500 ms flips to the adjacent page. Dropping over an icon's
centre (held 300 ms) folds both into a folder. Dropping into the dock moves it there (max 4).

Haptics: lift, slot change, folder create, page flip.

Persistence: AsyncStorage keeps pages, dock and folders.

## Not in scope

Real apps, widgets, app library, deleting with confirmation (remove just removes).
