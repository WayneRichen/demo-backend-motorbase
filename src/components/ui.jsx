import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { AlertTriangle, X } from 'lucide-react'

/* ---------- 頁首 ---------- */
export function PageHeader({ title, subtitle, eyebrow, actions, children }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="mb-1 text-xs font-semibold tracking-[0.16em] text-accent-600 uppercase">{eyebrow}</p>}
        <h1 className="text-2xl font-bold tracking-tight text-navy-900">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
        {children}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

/* ---------- 狀態標籤 ---------- */
const TONES = {
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
  slate: 'bg-slate-100 text-slate-500 ring-slate-500/15',
  amber: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  orange: 'bg-accent-50 text-accent-700 ring-accent-600/20',
  navy: 'bg-navy-900 text-white ring-navy-900',
}
const DOTS = { green: 'bg-emerald-500', slate: 'bg-slate-400', amber: 'bg-amber-500', orange: 'bg-accent-500', navy: 'bg-accent-500' }

export function Badge({ tone = 'slate', children, dot = true }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset ${TONES[tone]}`}>
      {dot && <span className={`size-1.5 rounded-full ${DOTS[tone]}`} />}
      {children}
    </span>
  )
}

/* ---------- 開關 ---------- */
export function Toggle({ checked, onChange, label, size = 'md' }) {
  const s = size === 'sm' ? { w: 'h-5 w-9', k: 'size-4', t: 'translate-x-4' } : { w: 'h-6 w-11', k: 'size-5', t: 'translate-x-5' }
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex shrink-0 items-center rounded-full p-0.5 transition-colors ${s.w} ${checked ? 'bg-accent-500' : 'bg-slate-300'}`}
    >
      <span className={`${s.k} rounded-full bg-white shadow-sm transition-transform ${checked ? s.t : 'translate-x-0'}`} />
    </button>
  )
}

/* ---------- 勾選框 ---------- */
export function Checkbox({ checked, indeterminate, onChange, label }) {
  return (
    <input
      type="checkbox"
      aria-label={label}
      checked={checked}
      ref={(el) => el && (el.indeterminate = !!indeterminate)}
      onChange={(e) => onChange(e.target.checked)}
      className="size-4 cursor-pointer rounded border-slate-300 accent-accent-500"
    />
  )
}

/* ---------- 彈出視窗 ---------- */
export function Modal({ open, onClose, title, children, footer, size = 'md' }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  if (!open) return null
  const width = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-3xl', xl: 'max-w-5xl' }[size]

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div className="animate-fade absolute inset-0 bg-navy-950/60 backdrop-blur-[2px]" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className={`animate-pop relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl ${width}`}
      >
        {title && (
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="text-base font-semibold text-navy-900">{title}</h2>
            <button className="icon-btn" onClick={onClose} aria-label="關閉">
              <X className="size-4" />
            </button>
          </div>
        )}
        <div className="thin-scroll overflow-y-auto">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-line bg-slate-50/60 px-5 py-3">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

/* ---------- 刪除確認 ---------- */
export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmText = '確認刪除', danger = true }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      footer={
        <>
          <button className="btn-outline" onClick={onClose}>
            取消
          </button>
          <button
            className={danger ? 'btn-danger' : 'btn-primary'}
            onClick={() => {
              onConfirm()
              onClose()
            }}
            autoFocus
          >
            {confirmText}
          </button>
        </>
      }
    >
      <div className="flex gap-4 px-5 pt-6 pb-5">
        <div className={`flex size-10 shrink-0 items-center justify-center rounded-full ${danger ? 'bg-red-50 text-red-600' : 'bg-accent-50 text-accent-600'}`}>
          <AlertTriangle className="size-5" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-navy-900">{title}</h3>
          <div className="mt-1.5 text-sm leading-6 text-slate-500">{message}</div>
        </div>
      </div>
    </Modal>
  )
}

/* ---------- 空狀態 ---------- */
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      {Icon && (
        <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <Icon className="size-6" />
        </div>
      )}
      <p className="font-semibold text-navy-900">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

/* ---------- 表單區塊 ---------- */
export function Section({ title, description, children, aside }) {
  return (
    <section className="card">
      <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
        <div>
          <h2 className="text-[15px] font-semibold text-navy-900">{title}</h2>
          {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
        </div>
        {aside}
      </div>
      <div className="p-5">{children}</div>
    </section>
  )
}

export function Field({ label, required, error, hint, children, className = '' }) {
  return (
    <div className={className}>
      {label && (
        <label className="label">
          {label}
          {required && <span className="ml-0.5 text-accent-600">*</span>}
        </label>
      )}
      {children}
      {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : hint ? <p className="mt-1 text-xs text-slate-400">{hint}</p> : null}
    </div>
  )
}

/* ---------- 下拉選單（原生 select 加樣式） ---------- */
export function Select({ className = '', children, ...props }) {
  return (
    <div className={`relative ${className}`}>
      <select {...props} className={`input appearance-none pr-9 ${props['aria-invalid'] ? 'input-error' : ''}`}>
        {children}
      </select>
      <svg className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
      </svg>
    </div>
  )
}

/* ---------- 分段切換 ---------- */
export function Segmented({ value, onChange, options, size = 'md' }) {
  return (
    <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`flex items-center gap-1.5 rounded-md font-medium whitespace-nowrap transition ${size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm'} ${
            value === o.value ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          {o.icon}
          {o.label}
          {o.count != null && <span className={`num text-xs ${value === o.value ? 'text-accent-600' : 'text-slate-400'}`}>{o.count}</span>}
        </button>
      ))}
    </div>
  )
}
