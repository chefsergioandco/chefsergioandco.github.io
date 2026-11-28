import type { Night } from './model'

/**
 * The public site's examples link here as #table?new=evening&kind=…&title=…, so Sergio lands in his evening editor
 * already filled in from the example he clicked. Only the example's own fields travel; no date, price or guest data.
 */
export function nightTemplateFromHash(hash: string): Partial<Night> | null {
  const query = hash.slice(1).split('?')[1]
  if (!query) return null
  const q = new URLSearchParams(query)
  if (q.get('new') !== 'evening') return null
  const kind = q.get('kind') === 'class' ? 'class' : 'table'
  const text = (key: string, max: number) => (q.get(key) ?? '').trim().slice(0, max)
  const whole = (key: string, min: number, max: number, fallback: number) => { const n = Number(q.get(key)); return Number.isInteger(n) && n >= min && n <= max ? n : fallback }
  const seats = whole('seats', 2, kind === 'class' ? 24 : 8, 8)
  const time = /^([01]\d|2[0-3]):[0-5]\d$/.test(q.get('time') ?? '') ? q.get('time')! : '19:00'
  return { title: text('title', 90), menu: text('menu', 1200), time, seats, minimum: whole('minimum', 1, seats, Math.min(4, seats)), ...(kind === 'class' ? { kind: 'class' as const, location: '' } : {}) }
}

/** Removes the template from the address once the editor has opened, so a reload doesn't open it again. */
export function clearNightTemplateHash() {
  const [section] = location.hash.slice(1).split('?')
  if (location.hash.includes('?')) history.replaceState(history.state, '', '#' + section)
}
