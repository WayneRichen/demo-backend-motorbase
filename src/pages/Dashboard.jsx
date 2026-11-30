import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ArrowDownRight, ArrowRight, ArrowUpRight, CalendarDays, CarFront, Eye, FileText, Flame, Plus } from 'lucide-react'
import { useData } from '../store/DataContext'
import { PageHeader, Badge, Segmented } from '../components/ui'
import { getDailyTraffic, getTrafficSummary } from '../utils/traffic'
import { coverOf, formatNumber, formatPrice, formatWan, relativeTime, vehicleName } from '../utils/format'
import { vehicleStatus } from '../data/options'

function StatCard({ icon: Icon, label, value, sub, highlight }) {
  return (
    <div className={`card relative overflow-hidden p-4 sm:p-5 ${highlight ? 'border-navy-900 bg-navy-900 text-white' : ''}`}>
      <div className="flex items-start justify-between">
        <p className={`text-[13px] font-medium ${highlight ? 'text-slate-400' : 'text-slate-500'}`}>{label}</p>
        <div className={`flex size-8 shrink-0 items-center justify-center rounded-lg sm:size-9 ${highlight ? 'bg-accent-500 text-white' : 'bg-slate-100 text-navy-900'}`}>
          <Icon className="size-[18px]" />
        </div>
      </div>
      <p className={`num mt-3 text-2xl leading-none sm:text-[28px] font-bold tracking-tight ${highlight ? 'text-white' : 'text-navy-900'}`}>{value}</p>
      <div className={`mt-3 text-xs ${highlight ? 'text-slate-400' : 'text-slate-500'}`}>{sub}</div>
    </div>
  )
}

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  return (
    <div className="rounded-lg bg-navy-900 px-3 py-2 text-xs text-white shadow-lg">
      <p className="text-slate-400">{p.date}</p>
      <p className="num mt-0.5 text-sm font-semibold">{formatNumber(p.views)} 次瀏覽</p>
    </div>
  )
}

export default function Dashboard() {
  const { vehicles, articles, user } = useData()
  const [range, setRange] = useState(30)

  const summary = useMemo(() => getTrafficSummary(), [])
  const traffic = useMemo(() => getDailyTraffic(range), [range])
  const rangeTotal = traffic.reduce((s, d) => s + d.views, 0)

  const countOf = (s) => vehicles.filter((v) => v.status === s).length
  const publishedArticles = articles.filter((a) => a.status === 'published').length
  const recent = [...vehicles].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5)
  const top = [...vehicles].sort((a, b) => b.views - a.views).slice(0, 5)
  const maxViews = top[0]?.views || 1
  const up = summary.monthChange >= 0

  const hour = new Date().getHours()
  const greeting = hour < 12 ? '早安' : hour < 18 ? '午安' : '晚安'
  const today = new Date().toLocaleDateString('zh-TW', { month: 'long', day: 'numeric', weekday: 'long' })

  return (
    <>
      <PageHeader
        eyebrow="Dashboard"
        title={`${greeting}，${user?.name ?? '管理員'}`}
        subtitle={`${today}・以下是網站營運概況`}
        actions={
          <>
            <Link to="/articles/new" className="btn-outline">
              <FileText className="size-4" />
              撰寫文章
            </Link>
            <Link to="/vehicles/new" className="btn-primary">
              <Plus className="size-4" />
              新增車輛
            </Link>
          </>
        }
      />

      {/* 統計卡片 */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard icon={Eye} label="網站總瀏覽次數" value={formatNumber(summary.totalViews)} sub="網站上線至今累計" />
        <StatCard
          icon={CalendarDays}
          label="本月瀏覽次數"
          value={formatNumber(summary.monthViews)}
          sub={
            <span className="flex items-center gap-1">
              <span className={`inline-flex items-center gap-0.5 font-semibold ${up ? 'text-emerald-600' : 'text-red-600'}`}>
                {up ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
                {Math.abs(summary.monthChange * 100).toFixed(1)}%
              </span>
              較上月同期
            </span>
          }
        />
        <StatCard
          icon={CarFront}
          label="車輛總數"
          value={vehicles.length}
          sub={
            <span>
              上架 <b className="num text-navy-900">{countOf('published')}</b>・預訂 <b className="num text-navy-900">{countOf('reserved')}</b>・售出{' '}
              <b className="num text-navy-900">{countOf('sold')}</b>
            </span>
          }
        />
        <StatCard
          icon={FileText}
          label="文章總數"
          value={articles.length}
          sub={
            <span>
              已發布 <b className="num text-navy-900">{publishedArticles}</b> 篇・草稿 <b className="num text-navy-900">{articles.length - publishedArticles}</b> 篇
            </span>
          }
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* 流量趨勢 */}
        <section className="card xl:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5">
            <div>
              <h2 className="text-[15px] font-semibold text-navy-900">網站瀏覽趨勢</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                近 {range} 天共 <span className="num font-semibold text-navy-900">{formatNumber(rangeTotal)}</span> 次瀏覽・日均{' '}
                <span className="num font-semibold text-navy-900">{formatNumber(rangeTotal / range)}</span>
              </p>
            </div>
            <Segmented
              size="sm"
              value={range}
              onChange={setRange}
              options={[
                { value: 7, label: '7 天' },
                { value: 30, label: '30 天' },
                { value: 90, label: '90 天' },
              ]}
            />
          </div>
          <div className="h-72 px-2 pt-4 pb-3">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={traffic} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="viewsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff6a13" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#ff6a13" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#eef0f3" />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  interval={range === 7 ? 0 : range === 30 ? 4 : 14}
                  tickMargin={8}
                />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} width={44} tickFormatter={(v) => formatNumber(v)} />
                <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#0b1220', strokeOpacity: 0.15, strokeDasharray: '4 4' }} />
                <Area
                  type="monotone"
                  dataKey="views"
                  stroke="#ff6a13"
                  strokeWidth={2}
                  fill="url(#viewsFill)"
                  activeDot={{ r: 4, fill: '#ff6a13', stroke: '#fff', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* 熱門車輛 TOP 5 */}
        <section className="card">
          <div className="flex items-center justify-between px-5 pt-5">
            <h2 className="flex items-center gap-2 text-[15px] font-semibold text-navy-900">
              <Flame className="size-4 text-accent-500" />
              熱門車輛 TOP 5
            </h2>
            <span className="text-xs text-slate-400">依瀏覽次數</span>
          </div>
          <ol className="space-y-1 p-3">
            {top.map((v, i) => (
              <li key={v.id}>
                <Link to={`/vehicles/${v.id}`} className="group flex items-center gap-3 rounded-lg p-2 transition hover:bg-slate-50">
                  <span
                    className={`num flex size-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                      i === 0 ? 'bg-accent-500 text-white' : i < 3 ? 'bg-navy-900 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {i + 1}
                  </span>
                  <img src={coverOf(v)} alt="" className="h-10 w-14 shrink-0 rounded-md bg-slate-100 object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-navy-900 group-hover:text-accent-600">{vehicleName(v)}</p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="h-1 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-accent-500" style={{ width: `${(v.views / maxViews) * 100}%` }} />
                      </div>
                      <span className="num w-12 text-right text-xs text-slate-500">{formatNumber(v.views)}</span>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* 最近新增車輛 */}
      <section className="card mt-6">
        <div className="flex items-center justify-between px-5 py-4">
          <h2 className="text-[15px] font-semibold text-navy-900">最近新增車輛</h2>
          <Link to="/vehicles" className="flex items-center gap-1 text-sm font-medium text-accent-600 hover:text-accent-700">
            查看全部
            <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-px border-t border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
          {recent.map((v) => (
            <Link key={v.id} to={`/vehicles/${v.id}`} className="group bg-white p-4 transition hover:bg-slate-50">
              <div className="relative aspect-[3/2] overflow-hidden rounded-lg bg-slate-100">
                <img src={coverOf(v)} alt={vehicleName(v)} className="size-full object-cover transition duration-500 group-hover:scale-105" />
                <div className="absolute top-2 left-2">
                  <Badge tone={vehicleStatus(v.status).tone}>{vehicleStatus(v.status).label}</Badge>
                </div>
              </div>
              <p className="mt-3 truncate text-sm font-semibold text-navy-900">{vehicleName(v)}</p>
              <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                <span>
                  {v.year}・{formatWan(v.mileage)}公里
                </span>
                <span>{relativeTime(v.createdAt)}</span>
              </div>
              <p className="num mt-2 font-bold text-accent-600">{formatPrice(v.price)}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}
