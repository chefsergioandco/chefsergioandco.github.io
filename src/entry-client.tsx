import { StrictMode, useEffect, useRef, useState, type ComponentType } from 'react'
import { flushSync } from 'react-dom'
import { hydrateRoot } from 'react-dom/client'
import { App } from './App'
import { installScrollNavigation } from './scroll-navigation'
import { installNextPage } from './next-page'

installScrollNavigation()
// Internal links are followed in the page (RoutedApp below), so only code, styles and photos are loaded ahead.
installNextPage({ documents: false })

// Route-level code splitting: each page hydrates with only its own code (the home page never downloads the booking form).
const pages: Record<string, () => Promise<ComponentType>> = {
  '/privacy/': () => import('./pages/Legal').then((m) => m.PrivacyPolicy),
  '/terms/': () => import('./pages/Legal').then((m) => m.TermsOfService),
  '/status/': () => import('./pages/ServiceStatus').then((m) => m.ServiceStatus),
  '/': () => import('./pages/Home').then((m) => m.Home),
  '/privatedining/': () => import('./pages/Services').then((m) => m.PrivateDining),
  '/cookingclasses/': () => import('./pages/Services').then((m) => m.CookingClasses),
  '/catering/': () => import('./pages/Services').then((m) => m.Catering),
  '/sergios-table/': () => import('./pages/Services').then((m) => m.SergiosTable),
  '/about/': () => import('./pages/About').then((m) => m.About),
  '/book/': () => import('./pages/Services').then((m) => m.Book),
  '/gift/': () => import('./gift/GiftPage').then((m) => m.GiftPage),
  '/gift/card/': () => import('./gift/GiftCardPage').then((m) => m.GiftCardPage),
  '/gift/thanks/': () => import('./gift/GiftCardPage').then((m) => m.GiftThanks),
  '/shot-list/': () => import('./pages/ShotList').then((m) => m.ShotList),
  '/book/done/': () => import('./booking/StatusPages').then((m) => m.BookDone),
  '/invitation/': () => import('./invitations/InvitationPage').then((m) => m.InvitationPage),
  '/invitation/preview/': () => import('./invitations/InvitationPage').then((m) => m.InvitationPreview),
  '/newsletter/confirm/': () => import('./components/NewsletterTokenPage').then(m => m.NewsletterConfirm),
  '/newsletter/unsubscribe/': () => import('./components/NewsletterTokenPage').then(m => m.NewsletterUnsubscribe),
  '/dashboard/': () => import('./account/CustomerDashboard').then((m) => m.CustomerDashboard),
  '/receipt/': () => import('./account/ReceiptPage').then((m) => m.ReceiptPage),
  '/admin/': () => import('./account/AdminPage').then((m) => m.AdminPage),
  '/account/sign-in/': () => import('./account/AccountPages').then(m => m.SignIn),
  '/account/create/': () => import('./account/AccountPages').then(m => m.CreateAccount),
  '/account/verify-email/': () => import('./account/AccountPages').then(m => m.VerifyEmail),
  '/account/password-reset/': () => import('./account/AccountPages').then(m => m.PasswordReset),
  '/account/check-email/': () => import('./account/AccountPages').then(m => m.CheckEmail),
  '/account/sign-out/': () => import('./account/AccountPages').then(m => m.SignOut),
  '/auth/logout/': () => import('./account/AccountPages').then(m => m.SignOut),
  '/account/signed-out/': () => import('./account/AccountPages').then(m => m.SignedOut),
  '/auth/callback/': () => import('./account/AccountPages').then(m => m.AuthCallback),
  '/account/callback/': () => import('./account/AccountPages').then(m => m.AuthCallback),
  '/book/pay/': () => import('./booking/StatusPages').then((m) => m.MockCheckout),
}

type StartViewTransition = (update: () => void) => unknown
/**
 * A brief crossfade between pages, started only once the next page's code is in hand. Prefetching keeps that
 * instant, so the animation never waits on the network; without the API, with reduced motion, on back/forward and
 * within one page, the swap stays instant.
 */
function commit(update: () => void, animate: boolean) {
  const start = (document as Document & { startViewTransition?: StartViewTransition }).startViewTransition
  if (!animate || !start || document.visibilityState !== 'visible' || matchMedia('(prefers-reduced-motion: reduce)').matches) { update(); return }
  try { start.call(document, () => flushSync(update)) } catch { update() }
}

function RoutedApp({ initialPath, initialPage }: { initialPath: string; initialPage: ComponentType }) {
  const [route, setRoute] = useState({ path: initialPath, Page: initialPage }), [error, setError] = useState('')
  const shown = useRef(initialPath)
  useEffect(() => {
    let request = 0, linked = false
    const load = async (how: 'link' | 'program' | 'history' | 'initial') => {
      const path = location.pathname, loader = pages[path]
      if (!loader) return
      const own = ++request
      try {
        const Page = await loader()
        if (own !== request) return
        // A followed link starts the new page at its top; the old page keeps its place until the swap.
        commit(() => {
          setError(''); setRoute({ path, Page }); shown.current = path
          if (how === 'link') scrollTo({ top: 0, left: 0, behavior: 'instant' })
        }, (how === 'link' || how === 'program') && path !== shown.current)
        document.title = path.startsWith('/dashboard/') ? 'Your evenings | Chef Sergio & Co.' : path.startsWith('/account/') || path.startsWith('/admin/') ? 'Your account | Chef Sergio & Co.' : document.title
      }
      catch { if (own === request) { setError('This page could not be opened. Check your connection and try again.'); if (how === 'link') scrollTo({ top: 0, left: 0, behavior: 'instant' }) } }
    }
    const navigate = () => { const how = linked ? 'link' : 'program'; linked = false; void load(how) }
    const traverse = () => { linked = false; void load('history') }
    const click = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const target = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null
      if (!target || target.hasAttribute('download') || target.target || target.hasAttribute('data-native-navigation')) return
      const url = new URL(target.href, location.href)
      if (url.origin !== location.origin || !pages[url.pathname] || (url.pathname === location.pathname && url.search === location.search && url.hash)) return
      event.preventDefault(); history.pushState(null, '', url.pathname + url.search + url.hash); linked = true; window.dispatchEvent(new Event('site:navigate'))
    }
    document.addEventListener('click', click); window.addEventListener('site:navigate', navigate); window.addEventListener('popstate', traverse)
    // A callback child can navigate during its first effect, before this parent effect installs.
    if (location.pathname !== initialPath) void load('initial')
    return () => { ++request; document.removeEventListener('click', click); window.removeEventListener('site:navigate', navigate); window.removeEventListener('popstate', traverse) }
  }, [])
  return <>{error && <p role="alert" className="notice">{error} <a href={location.href} data-native-navigation>Reload page</a></p>}<App path={route.path} Page={route.Page}/></>
}
const root = document.getElementById('root')!
const path = root.dataset.route || '/'
void pages[path]?.().then(Page => hydrateRoot(root, <StrictMode><RoutedApp initialPath={path} initialPage={Page}/></StrictMode>))
