import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

/**
 * Asks "Leave checkout?" when someone is about to walk away from an unfinished payment: the browser Back button,
 * a link on the page, or (on a computer) moving the mouse out through the top of the window. It never blocks the
 * redirect Stripe makes after a successful payment (that is not a click or a Back press), and `active` is turned off
 * as soon as the payment completes. A plain tab close is not intercepted on purpose: the browser's own prompt would
 * also fire on Stripe's success redirect.
 */
export default function LeaveGuard({ active, title = 'Leave checkout?', children, stayLabel = 'Stay and finish paying', leaveLabel = 'Leave' }) {
  const navigate = useNavigate()
  const [ask, setAsk] = useState(null) // { href?: string, back?: boolean }
  const shownByMouse = useRef(false)

  // Back button: keep one extra history entry so Back lands on the same page and shows the question.
  useEffect(() => {
    if (!active) return undefined
    window.history.pushState({ leaveGuard: true }, '')
    const onPop = () => {
      window.history.pushState({ leaveGuard: true }, '')
      setAsk({ back: true })
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [active])

  // Links on the page.
  useEffect(() => {
    if (!active) return undefined
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = e.target.closest && e.target.closest('a[href]')
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return
      if (a.closest('[data-leave-guard-ignore]')) return
      const url = new URL(a.href, window.location.href)
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return
      e.preventDefault()
      e.stopPropagation()
      setAsk({ href: url.pathname + url.search + url.hash })
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [active])

  // Mouse leaving through the top of the window (computer only, once).
  useEffect(() => {
    if (!active) return undefined
    const onOut = (e) => {
      if (shownByMouse.current || e.relatedTarget || e.clientY > 0) return
      shownByMouse.current = true
      setAsk((cur) => cur || { stay: true })
    }
    document.addEventListener('mouseout', onOut)
    return () => document.removeEventListener('mouseout', onOut)
  }, [active])

  if (!active || !ask) return null

  function leave() {
    const target = ask
    setAsk(null)
    if (target.href) navigate(target.href)
    else if (target.back) { window.history.go(-2) }
  }

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="leave-title" className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 text-black shadow-xl">
        <h2 id="leave-title" className="font-display text-xl font-bold">{title}</h2>
        <div className="mt-3 font-body text-sm leading-6 text-black/75">{children}</div>
        <div className="mt-5 flex flex-wrap gap-3">
          <button autoFocus onClick={() => setAsk(null)} className="rounded-full bg-black px-5 py-3 font-display text-sm font-bold text-white">{stayLabel}</button>
          {(ask.href || ask.back) && <button onClick={leave} className="rounded-full border border-black/20 px-5 py-3 font-display text-sm font-semibold">{leaveLabel}</button>}
          {ask.stay && <button onClick={() => setAsk(null)} className="rounded-full border border-black/20 px-5 py-3 font-display text-sm font-semibold">Close</button>}
        </div>
      </div>
    </div>
  )
}
