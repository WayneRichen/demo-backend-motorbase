import { useEffect, useRef, useState } from 'react'
import { Calendar, Droplets, Fuel, Gauge, MapPin, Monitor, Palette, Phone, Settings2, Smartphone } from 'lucide-react'
import { useData } from '../store/DataContext'
import { LineIcon } from './BrandIcons'
import { colorHex } from '../data/options'
import { PLACEHOLDER_IMG, formatDisplacement, formatNumber, vehicleName } from '../utils/format'
import { Segmented } from './ui'

/** 瀏覽器外框 */
export function BrowserFrame({ url, children, device, onDevice }) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-line bg-slate-50 px-3 py-2">
        <div className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </div>
        <div className="min-w-0 flex-1 truncate rounded-md bg-white px-3 py-1 text-[11px] text-slate-400 ring-1 ring-line">{url}</div>
        {onDevice && (
          <Segmented
            size="sm"
            value={device}
            onChange={onDevice}
            options={[
              { value: 'desktop', label: '', icon: <Monitor className="size-3.5" /> },
              { value: 'mobile', label: '', icon: <Smartphone className="size-3.5" /> },
            ]}
          />
        )}
      </div>
      <div className="bg-slate-100/70">{children}</div>
    </div>
  )
}

/** 前台車輛頁模擬 */
export default function VehiclePreview({ vehicle }) {
  const { settings } = useData()
  const [device, setDevice] = useState('desktop')
  const [active, setActive] = useState(0)
  const images = vehicle.images.length ? vehicle.images : [PLACEHOLDER_IMG]

  useEffect(() => {
    if (active >= images.length) setActive(0)
  }, [images.length, active])

  // 預覽區太窄時（例如並排編輯），桌機版也改用直式排版
  const boxRef = useRef(null)
  const [boxWidth, setBoxWidth] = useState(800)
  useEffect(() => {
    const el = boxRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setBoxWidth(entry.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const mobile = device === 'mobile'
  const stacked = mobile || boxWidth < 620
  const name = vehicleName(vehicle)
  const sold = vehicle.status === 'sold'
  const specs = [
    { icon: Calendar, label: '出廠年份', value: vehicle.year ? `${vehicle.year} 年` : '—' },
    { icon: Gauge, label: '里程數', value: vehicle.mileage !== '' ? `${formatNumber(vehicle.mileage)} km` : '—' },
    { icon: Droplets, label: '排氣量', value: formatDisplacement(vehicle.displacement, vehicle.fuel) },
    { icon: Settings2, label: '變速系統', value: vehicle.transmission || '—' },
    { icon: Fuel, label: '燃料類型', value: vehicle.fuel || '—' },
    {
      icon: Palette,
      label: '車身顏色',
      value: vehicle.color ? (
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded-full ring-1 ring-black/10" style={{ background: colorHex(vehicle.color) }} />
          {vehicle.color}
        </span>
      ) : (
        '—'
      ),
    },
  ]

  return (
    <BrowserFrame url={`${settings.siteUrl.replace(/^https?:\/\//, '')}/cars/${vehicle.id || 'new'}`} device={device} onDevice={setDevice}>
      <div ref={boxRef}>
      <div className={`mx-auto bg-white transition-all ${mobile ? 'my-4 w-[340px] overflow-hidden rounded-[22px] shadow-lg ring-6 ring-navy-900' : 'w-full'}`}>
        {/* 前台導覽列 */}
        <div className="flex items-center justify-between bg-navy-900 px-4 py-2.5">
          <div className="flex items-center gap-2">
            {settings.logo ? (
              <img src={settings.logo} alt="" className="h-5 w-auto rounded-sm bg-white object-contain px-0.5" />
            ) : (
              <span className="text-[11px] font-extrabold tracking-[0.14em] text-white">
                MOTOR<span className="text-accent-500">BASE</span>
              </span>
            )}
            {settings.logo && <span className="text-[11px] font-bold text-white">{settings.shopName}</span>}
          </div>
          {!stacked && (
            <div className="flex gap-4 text-[10px] text-slate-400">
              <span className="text-white">嚴選車輛</span>
              <span>文章專欄</span>
              <span>關於我們</span>
            </div>
          )}
        </div>

        <div className={stacked ? '' : 'grid grid-cols-5 gap-5 p-5'}>
          {/* 相簿 */}
          <div className={stacked ? '' : 'col-span-3'}>
            <div className={`relative aspect-[3/2] overflow-hidden bg-slate-100 ${stacked ? '' : 'rounded-lg'}`}>
              <img src={images[active] ?? images[0]} alt={name} className="size-full object-cover" />
              <span className="num absolute right-2 bottom-2 rounded bg-navy-950/70 px-1.5 py-0.5 text-[10px] text-white">
                {Math.min(active + 1, images.length)} / {images.length}
              </span>
              {vehicle.status === 'unpublished' && (
                <span className="absolute top-2 left-2 rounded bg-slate-900/80 px-2 py-0.5 text-[10px] font-medium text-white">預覽模式・目前未上架</span>
              )}
              {vehicle.status === 'reserved' && (
                <span className="absolute top-3 left-0 rounded-r-md bg-amber-400 px-3 py-1 text-xs font-bold tracking-wider text-navy-900 shadow">已預訂</span>
              )}
              {sold && (
                <div className="absolute inset-0 flex items-center justify-center bg-navy-950/45">
                  <span className="-rotate-6 rounded-md border-2 border-white px-4 py-1 text-lg font-extrabold tracking-[0.2em] text-white">SOLD 已售出</span>
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className={`thin-scroll flex gap-1.5 overflow-x-auto ${stacked ? 'px-3 pt-2' : 'mt-2'}`}>
                {images.map((src, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActive(i)}
                    className={`h-10 w-14 shrink-0 overflow-hidden rounded ring-2 transition ${i === active ? 'ring-accent-500' : 'opacity-60 ring-transparent hover:opacity-100'}`}
                  >
                    <img src={src} alt="" className="size-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 資訊 */}
          <div className={stacked ? 'p-4' : 'col-span-2'}>
            <p className="text-[10px] font-semibold tracking-[0.18em] text-accent-600 uppercase">{vehicle.brand || 'BRAND'}</p>
            <h3 className="mt-1 text-lg leading-snug font-bold text-navy-900">
              {vehicle.year && <span className="num">{vehicle.year} </span>}
              {name}
            </h3>
            <p className={`num mt-2 text-2xl font-extrabold ${sold ? 'text-slate-300 line-through decoration-2' : 'text-accent-600'}`}>
              {vehicle.price ? (
                <>
                  <span className="mr-0.5 text-sm font-semibold">NT$</span>
                  {formatNumber(vehicle.price)}
                </>
              ) : (
                <span className="text-base text-slate-300">售價未填</span>
              )}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-lg bg-line ring-1 ring-line">
              {specs.map(({ icon: Icon, label, value }) => (
                <div key={label} className="bg-white p-2.5">
                  <p className="flex items-center gap-1 text-[10px] text-slate-400">
                    <Icon className="size-3" />
                    {label}
                  </p>
                  <p className="num mt-0.5 text-xs font-semibold text-navy-900">{value}</p>
                </div>
              ))}
            </div>

            {sold ? (
              <div className="mt-4 rounded-md bg-slate-100 py-2 text-center text-xs font-semibold text-slate-500">此車已售出・歡迎詢問其他車輛</div>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-2">
                <span className="flex items-center justify-center gap-1.5 rounded-md bg-accent-500 py-2 text-xs font-semibold text-white">
                  <Phone className="size-3.5" />
                  {settings.phone || '來電洽詢'}
                </span>
                <span className="flex items-center justify-center gap-1.5 rounded-md bg-[#06C755] py-2 text-xs font-semibold text-white">
                  <LineIcon className="size-3.5" />
                  LINE 詢問
                </span>
              </div>
            )}
            {settings.address && (
              <p className="mt-2 flex items-center gap-1 text-[10px] text-slate-400">
                <MapPin className="size-3" />
                {settings.address}
              </p>
            )}
          </div>

          <div className={stacked ? 'border-t border-line p-4' : 'col-span-5 border-t border-line pt-4'}>
            <h4 className="text-sm font-bold text-navy-900">車況說明</h4>
            <p className="mt-1.5 text-xs leading-6 whitespace-pre-line text-slate-600">{vehicle.description || '尚未填寫車輛描述。'}</p>
          </div>
        </div>
      </div>
      </div>
    </BrowserFrame>
  )
}
