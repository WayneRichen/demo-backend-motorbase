import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { useData } from '../store/DataContext'
import { Logo } from '../components/Layout'

export default function Login() {
  const { user, login } = useData()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('demo@motorbase.tw')
  const [password, setPassword] = useState('motorbase')
  const [remember, setRemember] = useState(true)
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to="/" replace />

  const submit = (e) => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('請輸入有效的電子郵件')
    if (password.length < 4) return setError('密碼至少 4 個字元')
    setError('')
    setLoading(true)
    // 模擬 API 延遲
    setTimeout(() => {
      login(email, remember)
      navigate(location.state?.from || '/', { replace: true })
    }, 600)
  }

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[1.1fr_1fr]">
      {/* 左側主視覺 */}
      <div className="relative hidden overflow-hidden bg-navy-950 lg:block">
        <img src="images/login-bg.jpg" alt="" className="absolute inset-0 size-full object-cover opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/30 to-navy-950/50" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Logo />
          <div>
            <div className="mb-6 h-1 w-12 rounded-full bg-accent-500" />
            <h1 className="text-4xl leading-tight font-bold tracking-tight text-white xl:text-5xl">
              Your Inventory.
              <br />
              Your Stories.
              <br />
              <span className="text-accent-500">Your Business.</span>
            </h1>
            <p className="mt-5 max-w-md text-[15px] leading-7 text-slate-300">讓中古車商用最簡單的方式管理車輛、發布文章，掌握網站流量。</p>
          </div>
          <p className="text-xs tracking-wide text-slate-500">© {new Date().getFullYear()} MOTORBASE · Used Car Management System</p>
        </div>
      </div>

      {/* 右側登入表單 */}
      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-10 lg:hidden">
            <Logo light={false} />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-navy-900">歡迎回來</h2>
          <p className="mt-1.5 text-sm text-slate-500">登入 MOTORBASE 後台，管理你的車輛與網站內容。</p>

          <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
            <div>
              <label className="label" htmlFor="email">
                電子郵件
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                <input id="email" type="email" className="input py-2.5 pl-9" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label className="label" htmlFor="password">
                  密碼
                </label>
                <button type="button" className="mb-1.5 text-xs text-slate-400 hover:text-accent-600" onClick={() => setError('示範版本：任意帳號密碼皆可登入')}>
                  忘記密碼？
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type={showPw ? 'text' : 'password'}
                  className="input py-2.5 pr-10 pl-9"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                  aria-label={showPw ? '隱藏密碼' : '顯示密碼'}
                >
                  {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-4 accent-accent-500" />
              保持登入
            </label>

            {error && <p className="rounded-lg bg-accent-50 px-3 py-2 text-sm text-accent-700">{error}</p>}

            <button type="submit" disabled={loading} className="btn-dark group w-full py-3">
              {loading ? (
                <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              ) : (
                <>
                  登入
                  <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 rounded-lg border border-dashed border-line px-4 py-3 text-xs leading-5 text-slate-500">
            <span className="font-semibold text-slate-700">作品集示範</span>：已預填示範帳號，任意電子郵件與密碼皆可登入。資料僅儲存在你的瀏覽器中。
          </div>
        </div>
      </div>
    </div>
  )
}
