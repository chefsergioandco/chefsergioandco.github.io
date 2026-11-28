import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { api } from '../booking/api'
import { dishes } from '../content/menu'
import './DishRotator.css'

const HOLD_MS = 2600, FADE_MS = 500

/**
 * One dish at a time, fading to the next: Sergio's dishes from his Booking setup, or his captured menu until he sets
 * them. Screen readers get the whole list; reduced motion shows it as a plain list. Hover or focus pauses it.
 */
export function DishRotator({ label }: { label: string }) {
  const fallback = dishes.map(d => d.name)
  const [items, setItems] = useState<string[]>(fallback), [index, setIndex] = useState(0), [visible, setVisible] = useState(true)
  const [live, setLive] = useState(false), [paused, setPaused] = useState(false)
  const reduce = useReducedMotion()
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    setLive(true)
    let current = true
    api.config().then(config => {
      const configured = (config.menuHighlights ?? []).map(item => item.trim()).filter(Boolean)
      if (current && configured.length) { setItems(configured); setIndex(0) }
    }, () => { /* The captured menu stays. */ })
    return () => { current = false }
  }, [])
  useEffect(() => {
    if (!live || reduce || paused || items.length < 2) return
    timer.current = setTimeout(() => {
      setVisible(false)
      timer.current = setTimeout(() => { setIndex(value => (value + 1) % items.length); setVisible(true) }, FADE_MS)
    }, HOLD_MS)
    return () => clearTimeout(timer.current)
  }, [live, reduce, paused, index, items.length])
  useEffect(() => { const hidden = () => setPaused(document.hidden); document.addEventListener('visibilitychange', hidden); return () => document.removeEventListener('visibilitychange', hidden) }, [])

  const list = <ul className={live && !reduce ? 'sr-only' : 'dish-rotator-list'} aria-label={label}>
    {items.map((item, i) => <li key={i} {...(fallback.includes(item) ? { 'data-menu-item': '' } : {})}>{item}</li>)}
  </ul>
  if (!live || reduce) return <div className="dish-rotator" data-dish-rotator="static">{list}</div>
  return <div className="dish-rotator" data-dish-rotator onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(document.hidden)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
    {list}
    <p className="dish-rotator-current" aria-hidden="true" data-visible={visible}>{items[index % items.length]}</p>
    <p className="dish-rotator-count" aria-hidden="true">{items.map((_, i) => <span key={i} data-active={i === index % items.length}/>)}</p>
  </div>
}
