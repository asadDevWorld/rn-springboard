import type {
  SpringboardApp,
  SpringboardLayout,
} from '@asaddevworld/springboard';

const APPS: SpringboardApp[] = (
  [
    ['Mail', '✉︎', ['#3B82F6', '#1D4ED8']],
    ['Photos', '❀', ['#F97316', '#EC4899']],
    ['Maps', '➤', ['#22C55E', '#15803D']],
    ['Music', '♪', ['#F43F5E', '#BE123C']],
    ['Notes', '≡', ['#FACC15', '#CA8A04']],
    ['Camera', '◉', ['#6B7280', '#374151']],
    ['Weather', '☁', ['#0EA5E9', '#0369A1']],
    ['Clock', '◷', ['#111827', '#1F2937']],
    ['Calendar', '▦', ['#EF4444', '#B91C1C']],
    ['Files', '▤', ['#60A5FA', '#2563EB']],
    ['Wallet', '▭', ['#111827', '#4B5563']],
    ['Health', '♥', ['#F472B6', '#DB2777']],
    ['Books', '▮', ['#FB923C', '#EA580C']],
    ['Podcasts', '◍', ['#A855F7', '#7E22CE']],
    ['Stocks', '⤴', ['#1F2937', '#111827']],
    ['Home', '⌂', ['#F59E0B', '#D97706']],
    ['Reminders', '●', ['#F87171', '#DC2626']],
    ['Translate', '文', ['#2563EB', '#1E40AF']],
    ['Fitness', '◐', ['#84CC16', '#4D7C0F']],
    ['Shortcuts', '⧉', ['#6366F1', '#4338CA']],
    ['Phone', '✆', ['#22C55E', '#16A34A']],
    ['Messages', '✎', ['#22C55E', '#15803D']],
    ['Safari', '✦', ['#0EA5E9', '#2563EB']],
    ['Settings', '⚙', ['#9CA3AF', '#4B5563']],
  ] as const
).map(([label, glyph, color], i) => ({
  kind: 'app',
  id: `app-${i}`,
  label,
  glyph,
  color,
}));

export const DEFAULT_LAYOUT: SpringboardLayout = {
  pages: [APPS.slice(0, 16), APPS.slice(16, 20)],
  dock: APPS.slice(20, 24),
};
