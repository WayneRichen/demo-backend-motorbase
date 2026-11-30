import { useState } from 'react'
import { MoreVertical, Monitor, Search, Smartphone } from 'lucide-react'
import { useData } from '../store/DataContext'
import { Segmented } from './ui'

/**
 * 中文字在 Google 結果中寬度約為英文兩倍，
 * 以「全形 = 2、半形 = 1」估算顯示寬度，比單純字數準確。
 */
export const displayWidth = (s = '') => [...s].reduce((n, ch) => n + (/[\u0000-ÿ]/.test(ch) ? 1 : 2), 0)

export const SEO_LIMITS = { title: 60, description: 160 }

const stripHtml = (html = '') => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()

function truncateByWidth(s, max) {
  let w = 0
  let out = ''
  for (const ch of s) {
    w += /[\u0000-ÿ]/.test(ch) ? 1 : 2
    if (w > max) return out.trimEnd() + ' ...'
    out += ch
  }
  return out
}

/** 長度提示條 */
export function LengthMeter({ value, max, min }) {
  const w = displayWidth(value)
  const pct = Math.min(100, (w / max) * 100)
  const state = w === 0 ? 'empty' : w > max ? 'over' : w < min ? 'short' : 'good'
  const color = { empty: 'bg-slate-200', over: 'bg-red-500', short: 'bg-amber-400', good: 'bg-emerald-500' }[state]
  const text = {
    empty: '未填寫，將使用預設內容',
    over: '太長，搜尋結果會被截斷',
    short: '偏短，可以再多描述一些',
    good: '長度剛好',
  }[state]
  return (
    <div className="mt-1.5 flex items-center gap-2">
      <div className="h-1 flex-1 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className={`text-[11px] whitespace-nowrap ${state === 'over' ? 'text-red-600' : 'text-slate-400'}`}>
        {text}・<span className="num">{w}</span>/{max}
      </span>
    </div>
  )
}

export default function SeoPreview({ article }) {
  const { settings } = useData()
  const [device, setDevice] = useState('desktop')
  const mobile = device === 'mobile'

  const domain = settings.siteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')
  const title = article.seoTitle || (article.title ? `${article.title}｜${settings.shopName}` : '')
  const desc = article.seoDescription || article.excerpt || stripHtml(article.content)
  const date = article.publishedAt ? new Date(article.publishedAt) : new Date()
  const dateText = `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
  const slug = article.slug || 'article'

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs text-slate-500">模擬 Google 搜尋結果</span>
        <Segmented
          size="sm"
          value={device}
          onChange={setDevice}
          options={[
            { value: 'desktop', label: '桌機', icon: <Monitor className="size-3.5" /> },
            { value: 'mobile', label: '手機', icon: <Smartphone className="size-3.5" /> },
          ]}
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-line bg-white">
        {/* 假的 Google 搜尋列 */}
        <div className="flex items-center gap-3 border-b border-line px-4 py-2.5">
          <span className="text-base font-medium tracking-tight select-none">
            <span className="text-[#4285F4]">G</span>
            <span className="text-[#EA4335]">o</span>
            <span className="text-[#FBBC05]">o</span>
            <span className="text-[#4285F4]">g</span>
            <span className="text-[#34A853]">l</span>
            <span className="text-[#EA4335]">e</span>
          </span>
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-line px-3 py-1 text-xs text-slate-600 shadow-sm">
            <span className="truncate">{article.title || '文章標題'}</span>
            <Search className="ml-auto size-3.5 shrink-0 text-[#4285F4]" />
          </div>
        </div>

        <div className={`p-4 ${mobile ? 'mx-auto max-w-[360px]' : ''}`} style={{ fontFamily: 'Arial, "Noto Sans TC", sans-serif' }}>
          <div className={mobile ? 'rounded-xl p-3 shadow-[0_1px_6px_rgba(32,33,36,0.18)]' : ''}>
            <div className="flex items-center gap-2.5">
              <div className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#dadce0] bg-[#f1f3f4]">
                {settings.logo ? (
                  <img src={settings.logo} alt="" className="size-full object-contain" />
                ) : (
                  <svg viewBox="0 0 64 64" className="size-4">
                    <path d="M14 44V20h7l11 14 11-14h7v24h-7V31l-11 13-11-13v13z" fill="#0B1220" />
                  </svg>
                )}
              </div>
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-sm text-[#202124]">{settings.shopName}</p>
                <p className="truncate text-xs text-[#4d5156]">
                  {settings.siteUrl.replace(/\/$/, '')} › blog › {slug}
                </p>
              </div>
              <MoreVertical className="size-4 shrink-0 text-[#70757a]" />
            </div>

            <h3 className={`mt-2 leading-snug text-[#1a0dab] hover:underline ${mobile ? 'text-base' : 'text-xl'}`}>
              {title ? truncateByWidth(title, mobile ? 70 : SEO_LIMITS.title) : <span className="text-slate-300">尚未輸入標題</span>}
            </h3>

            <div className={`mt-1 text-sm leading-[1.58] text-[#4d5156] ${mobile ? 'flex gap-3' : ''}`}>
              <p className="min-w-0 flex-1">
                <span className="text-[#70757a]">{dateText} — </span>
                {desc ? truncateByWidth(desc, SEO_LIMITS.description) : <span className="text-slate-300">尚未輸入描述</span>}
              </p>
              {mobile && article.cover && <img src={article.cover} alt="" className="size-[72px] shrink-0 rounded-lg object-cover" />}
            </div>
          </div>
        </div>
      </div>
      <p className="mt-2 text-[11px] text-slate-400">
        網址：{domain}/blog/{slug}
      </p>
    </div>
  )
}
