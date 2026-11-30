import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown } from 'lucide-react'
import { VEHICLE_STATUS, vehicleStatus } from '../data/options'
import { Badge } from './ui'

/** 車輛狀態下拉選單（以 portal 定位，避免被表格的 overflow 裁切） */
export default function StatusPicker({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState(null)
  const btnRef = useRef(null)
  const menuRef = useRef(null)
  const current = vehicleStatus(value)

  useLayoutEffect(() => {
    if (!open) return
    const place = () => {
      const r = btnRef.current.getBoundingClientRect()
      const menuH = 4 * 52 + 12
      const below = window.innerHeight - r.bottom > menuH
      setPos({ left: Math.min(r.left, window.innerWidth - 248), top: below ? r.bottom + 6 : r.top - menuH - 6 })
    }
    place()
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const close = (e) => {
      if (!menuRef.current?.contains(e.target) && !btnRef.current?.contains(e.target)) setOpen(false)
    }
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', esc)
    }
  }, [open])

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`車輛狀態：${current.label}`}
        className="group inline-flex items-center gap-1 rounded-full transition hover:opacity-80"
      >
        <Badge tone={current.tone}>{current.label}</Badge>
        <ChevronDown className={`size-3.5 text-slate-400 transition group-hover:text-slate-700 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open &&
        pos &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            style={{ left: pos.left, top: pos.top }}
            className="animate-pop fixed z-50 w-60 rounded-xl border border-line bg-white p-1.5 shadow-xl shadow-navy-950/10"
          >
            {Object.entries(VEHICLE_STATUS).map(([key, s]) => (
              <button
                key={key}
                type="button"
                role="option"
                aria-selected={key === value}
                onClick={() => {
                  setOpen(false)
                  if (key !== value) onChange(key)
                }}
                className={`flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition hover:bg-slate-50 ${key === value ? 'bg-slate-50' : ''}`}
              >
                <div className="min-w-0 flex-1">
                  <Badge tone={s.tone}>{s.label}</Badge>
                  <p className="mt-1 text-[11px] text-slate-500">{s.desc}</p>
                </div>
                {key === value && <Check className="mt-0.5 size-4 shrink-0 text-accent-500" />}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  )
}
