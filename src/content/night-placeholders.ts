/**
 * Prototype-only examples shown where Sergio has not yet published class dates or evenings at his table. Dishes are
 * only those on his own menu (content/menu.source.json); dates, prices and places are left for him to set.
 * Signed in as Sergio, each example opens his evening editor already filled in from it.
 */
export type NightPlaceholder = { id: string; kind: 'class' | 'table'; title: string; menu: string; start: string; seats: number; minimum: number }

export const NIGHT_PLACEHOLDERS: NightPlaceholder[] = [
  { id: 'class-paella', kind: 'class', title: 'Seafood Paella class', menu: 'Seafood Paella', start: '18:00', seats: 10, minimum: 4 },
  { id: 'class-curry', kind: 'class', title: 'Thai Chicken Curry class', menu: 'Thai Chicken Curry', start: '18:00', seats: 10, minimum: 4 },
  { id: 'table-seafood', kind: 'table', title: 'A seafood evening', menu: 'Seafood Vol-au-Vent\nLobster Bisque\nSeafood Paella', start: '19:00', seats: 8, minimum: 4 },
  { id: 'table-stroganoff', kind: 'table', title: 'Beef Stroganoff supper', menu: 'Lobster Bisque\nBeef Stroganoff', start: '19:00', seats: 8, minimum: 4 },
]

/** The admin link that opens the evening editor prefilled. The hash carries only the example's own fields. */
export function placeholderSetupHref(p: NightPlaceholder) {
  const q = new URLSearchParams({ new: 'evening', kind: p.kind, title: p.title, menu: p.menu, time: p.start, seats: String(p.seats), minimum: String(p.minimum) })
  return `/admin/#table?${q.toString()}`
}
