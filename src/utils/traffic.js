/**
 * 模擬網站流量：以日期當作亂數種子，同一天永遠產生相同數字，
 * 重新整理不會跳動，也不需要存進 localStorage。
 */
const hash = (str) => {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return ((h >>> 0) % 10000) / 10000
}

const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

function viewsOn(date, daysAgo) {
  const dow = date.getDay()
  const weekend = dow === 0 || dow === 6 ? 1.35 : 1
  const trend = 1 - daysAgo / 900 // 近期流量逐步成長
  const noise = 0.8 + hash(key(date)) * 0.45
  return Math.round(560 * weekend * trend * noise)
}

/** 回傳過去 days 天（含今天）的每日瀏覽 */
export function getDailyTraffic(days = 30) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const out = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    out.push({ date: key(d), label: `${d.getMonth() + 1}/${d.getDate()}`, views: viewsOn(d, i) })
  }
  return out
}

export function getTrafficSummary() {
  const year = getDailyTraffic(730)
  const now = new Date()
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const prevMonth = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}`
  const sumWhere = (fn) => year.filter(fn).reduce((s, d) => s + d.views, 0)

  const monthViews = sumWhere((d) => d.date.startsWith(thisMonth))
  // 上個月同期（1 號到今天同一日）做比較才公平
  const dayOfMonth = now.getDate()
  const prevSamePeriod = sumWhere((d) => d.date.startsWith(prevMonth) && Number(d.date.slice(8)) <= dayOfMonth)

  return {
    totalViews: 128_640 + year.reduce((s, d) => s + d.views, 0), // 上線至今
    monthViews,
    monthChange: prevSamePeriod ? (monthViews - prevSamePeriod) / prevSamePeriod : 0,
  }
}
