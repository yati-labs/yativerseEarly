import { useEffect, useId, useRef, useState } from 'react'
import { Info } from 'lucide-react'

/** A small "i" that opens a short explanation. Works with tap, click and keyboard; closes on Escape or outside click. */
export default function InfoTip({ title, children, className = '' }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return undefined
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey) }
  }, [open])
  return (
    <span ref={ref} className={`relative inline-block align-middle ${className}`} data-leave-guard-ignore>
      <button type="button" aria-label={title ? `More about ${title}` : 'More information'} aria-expanded={open} aria-controls={id}
        onClick={() => setOpen((o) => !o)} className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full text-current opacity-60 hover:opacity-100 focus:opacity-100">
        <Info size={14} aria-hidden="true" />
      </button>
      {open && (
        <span id={id} role="tooltip" className="absolute left-1/2 top-full z-40 mt-2 w-64 -translate-x-1/2 rounded-xl border border-black/10 bg-white p-3 text-left text-xs font-normal leading-5 text-black shadow-lg">
          {title && <b className="mb-1 block text-sm">{title}</b>}
          {children}
        </span>
      )}
    </span>
  )
}
