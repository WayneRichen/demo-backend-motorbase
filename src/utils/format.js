const nf = new Intl.NumberFormat('zh-TW')

export const formatNumber = (n) => nf.format(Math.round(Number(n) || 0))

export const formatPrice = (n) => `NT$ ${formatNumber(n)}`

/** 758000 → 75.8 萬 */
export const formatWan = (n) => {
  const wan = (Number(n) || 0) / 10000
  return `${wan % 1 === 0 ? wan : wan.toFixed(1)} 萬`
}

export const formatMileage = (n) => `${formatNumber(n)} km`

export const formatDisplacement = (cc, fuel) =>
  fuel === '純電' || !Number(cc) ? '電動' : `${formatNumber(cc)} cc`

/** 大數字縮寫：186,420 → 18.6 萬 */
export const formatCompact = (n) => {
  n = Number(n) || 0
  if (n >= 10000) return `${(n / 10000).toFixed(1)} 萬`
  return formatNumber(n)
}

export const formatDate = (iso) => {
  if (!iso) return '—'
  const d = new Date(iso)
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`
}

export const relativeTime = (iso) => {
  if (!iso) return ''
  const diff = Date.now() - new Date(iso).getTime()
  const day = 86400000
  if (diff < 60000) return '剛剛'
  if (diff < 3600000) return `${Math.floor(diff / 60000)} 分鐘前`
  if (diff < day) return `${Math.floor(diff / 3600000)} 小時前`
  if (diff < day * 30) return `${Math.floor(diff / day)} 天前`
  return formatDate(iso)
}

export const vehicleName = (v) => [v.brand, v.model].filter(Boolean).join(' ') || '未命名車輛'

export const uid = (prefix = 'id') => `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`

/** 無照片時的佔位圖 */
export const PLACEHOLDER_IMG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200"><rect width="300" height="200" fill="#eef0f3"/><g fill="none" stroke="#b6bdc8" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" transform="translate(114 70)"><path d="M8 40h56M6 40V28l8-18h44l8 18v12"/><circle cx="18" cy="44" r="6"/><circle cx="54" cy="44" r="6"/></g></svg>',
  )

export const coverOf = (v) => v?.images?.[0] || PLACEHOLDER_IMG
