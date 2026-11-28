import { useAuth } from '../account/AuthProvider'
import { Icon } from '../components/Icons'
import { href } from '../components/ui'
import { NIGHT_PLACEHOLDERS, placeholderSetupHref } from '../content/night-placeholders'
import { clock } from './format'
import './NightPlaceholders.css'

/**
 * Shown in the prototype while Sergio has published nothing of this kind: striped like his other open decisions, never
 * bookable. Signed in as Sergio, each one opens his evening editor filled in from it.
 */
export function NightPlaceholders({ kind }: { kind: 'class' | 'table' }) {
  const { state } = useAuth()
  const sergio = state.kind === 'authenticated' && state.identity.isAdmin
  const noun = kind === 'class' ? 'class' : 'evening'
  return <div className="night-placeholders" data-night-placeholders={kind}>
    <p className="night-placeholders-note">{kind === 'class' ? 'Sergio hasn’t published class dates yet. These examples show how they’ll appear.' : 'Sergio hasn’t opened his table yet. These examples show how his evenings will appear.'}</p>
    <ul className="night-placeholders-list">
      {NIGHT_PLACEHOLDERS.filter(p => p.kind === kind).map(p => <li key={p.id} className="night-placeholder" data-night-placeholder={p.id}>
        <div className="night-placeholder-main">
          <span className="night-placeholder-tag">Example · date and price to be set</span>
          <p className="night-placeholder-title">{p.title}</p>
          <p className="night-placeholder-meta">{clock(p.start)} · {p.seats} seats · {kind === 'class' ? 'place to be set' : 'at Sergio’s home'}</p>
          <p className="night-placeholder-menu"><span>{kind === 'class' ? 'You’ll cook' : 'Menu'}</span>{p.menu.split('\n').join(' · ')}</p>
        </div>
        {sergio
          ? <a className="night-placeholder-setup" href={href(placeholderSetupHref(p))}><Icon name="calendar-days" size={17}/>Set up this {noun}</a>
          : <p className="night-placeholder-closed">Not open for requests yet</p>}
      </li>)}
    </ul>
  </div>
}
