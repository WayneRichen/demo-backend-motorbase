import { Suspense, useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { CarFront, FileText, LayoutDashboard, LogOut, Menu, Plus, Settings, X } from 'lucide-react'
import { useData } from '../store/DataContext'

export function Logo({ light = true, compact = false }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg viewBox="0 0 64 64" className="size-8 shrink-0">
        <rect width="64" height="64" rx="14" fill={light ? '#ffffff' : '#0B1220'} fillOpacity={light ? 0.08 : 1} />
        <path d="M14 44V20h7l11 14 11-14h7v24h-7V31l-11 13-11-13v13z" fill={light ? '#fff' : '#fff'} />
        <rect x="14" y="48" width="36" height="4" rx="2" fill="#FF6A13" />
      </svg>
      {!compact && (
        <div className="leading-none">
          <div className={`text-[17px] font-extrabold tracking-[0.12em] ${light ? 'text-white' : 'text-navy-900'}`}>
            MOTOR<span className="text-accent-500">BASE</span>
          </div>
          <div className={`mt-1 text-[9px] font-medium tracking-[0.22em] ${light ? 'text-slate-500' : 'text-slate-400'}`}>USED CAR MANAGEMENT</div>
        </div>
      )}
    </div>
  )
}

const NAV = [
  { to: '/', label: '總覽', en: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/vehicles', label: '車輛管理', en: 'Vehicles', icon: CarFront },
  { to: '/articles', label: '文章管理', en: 'Articles', icon: FileText },
  { to: '/settings', label: '基本設定', en: 'Settings', icon: Settings },
]

function SidebarContent({ onNavigate }) {
  const { vehicles, articles, user, logout, settings } = useData()
  const navigate = useNavigate()
  const counts = { '/vehicles': vehicles.length, '/articles': articles.length }

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Logo />
      </div>

      <div className="px-3 pt-2">
        <button
          onClick={() => {
            navigate('/vehicles/new')
            onNavigate?.()
          }}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent-500 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-600"
        >
          <Plus className="size-4" strokeWidth={2.5} />
          新增車輛
        </button>
      </div>

      <nav className="mt-6 flex-1 space-y-1 px-3">
        <p className="px-3 pb-2 text-[10px] font-semibold tracking-[0.2em] text-slate-500 uppercase">Menu</p>
        {NAV.map(({ to, label, en, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                isActive ? 'bg-white/[0.07] text-white' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && <span className="absolute top-2 bottom-2 left-0 w-[3px] rounded-r bg-accent-500" />}
                <Icon className={`size-[18px] ${isActive ? 'text-accent-500' : ''}`} />
                <span className="flex-1">
                  <span className="font-medium">{label}</span>
                  <span className="ml-1.5 text-[11px] text-slate-500">{en}</span>
                </span>
                {counts[to] != null && <span className="num rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[11px] text-slate-400">{counts[to]}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="m-3 rounded-xl bg-white/[0.04] p-3">
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent-500/15 text-sm font-bold text-accent-400 uppercase">
            {settings.logo ? <img src={settings.logo} alt="" className="size-full bg-white object-contain" /> : (user?.name?.[0] ?? 'A')}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">{settings.shopName || 'MOTORBASE'}</p>
            <p className="truncate text-xs text-slate-500">{user?.email}</p>
          </div>
          <button onClick={logout} className="rounded-md p-1.5 text-slate-500 transition hover:bg-white/10 hover:text-white" title="登出" aria-label="登出">
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Layout() {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <div className="min-h-screen">
      {/* 桌機側邊欄 */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-navy-900 lg:block">
        <SidebarContent />
      </aside>

      {/* 手機側邊欄 */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="animate-fade absolute inset-0 bg-navy-950/60" onClick={() => setOpen(false)} />
          <aside className="animate-pop absolute inset-y-0 left-0 w-72 bg-navy-900 shadow-2xl">
            <button onClick={() => setOpen(false)} className="absolute top-4 right-3 rounded-md p-1.5 text-slate-400 hover:bg-white/10" aria-label="關閉選單">
              <X className="size-5" />
            </button>
            <SidebarContent onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        {/* 手機頂部列 */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between bg-navy-900 px-4 lg:hidden">
          <button onClick={() => setOpen(true)} className="-ml-1 rounded-md p-1.5 text-slate-300 hover:bg-white/10" aria-label="開啟選單">
            <Menu className="size-5" />
          </button>
          <Logo />
          <span className="w-8" />
        </header>

        <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
          <Suspense
            fallback={
              <div className="flex h-[60vh] items-center justify-center">
                <span className="size-6 animate-spin rounded-full border-2 border-slate-200 border-t-accent-500" />
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
}
