import { useMemo, useState } from 'react'
import { Database, Globe, MapPin, Phone, RotateCcw, Save, Store } from 'lucide-react'
import { FacebookIcon, InstagramIcon, LineIcon } from '../components/BrandIcons'
import { useData } from '../store/DataContext'
import { useToast } from '../store/ToastContext'
import { ConfirmDialog, Field, PageHeader, Section } from '../components/ui'
import { SingleImageUpload } from '../components/ImageUploader'

const URL_RE = /^https?:\/\/[^\s.]+\.[^\s]+$/i

function IconInput({ icon: Icon, invalid, ...props }) {
  return (
    <div className="relative">
      <Icon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
      <input {...props} className={`input pl-9 ${invalid ? 'input-error' : ''}`} />
    </div>
  )
}

/** 前台頁尾預覽 */
function FooterPreview({ s }) {
  return (
    <div className="overflow-hidden rounded-xl bg-navy-900 p-5 text-sm text-slate-300">
      <div className="flex items-center gap-2.5">
        {s.logo ? (
          <img src={s.logo} alt="" className="h-9 w-auto max-w-24 rounded bg-white object-contain p-1" />
        ) : (
          <span className="text-base font-extrabold tracking-[0.12em] text-white">
            MOTOR<span className="text-accent-500">BASE</span>
          </span>
        )}
        {s.logo && <span className="font-bold text-white">{s.shopName}</span>}
      </div>
      <ul className="mt-4 space-y-2 text-xs">
        {s.phone && (
          <li className="flex items-center gap-2">
            <Phone className="size-3.5 text-accent-500" />
            {s.phone}
          </li>
        )}
        {s.address && (
          <li className="flex items-center gap-2">
            <MapPin className="size-3.5 text-accent-500" />
            {s.address}
          </li>
        )}
      </ul>
      <div className="mt-4 flex gap-2">
        {s.line && (
          <span className="flex size-8 items-center justify-center rounded-full bg-[#06C755] text-white">
            <LineIcon className="size-4" />
          </span>
        )}
        {s.facebook && (
          <span className="flex size-8 items-center justify-center rounded-full bg-white/10 text-white">
            <FacebookIcon className="size-4" />
          </span>
        )}
        {s.instagram && (
          <span className="flex size-8 items-center justify-center rounded-full bg-white/10 text-white">
            <InstagramIcon className="size-4" />
          </span>
        )}
      </div>
      <p className="mt-5 border-t border-white/10 pt-3 text-[11px] text-slate-500">
        © {new Date().getFullYear()} {s.shopName || '車行名稱'}. All rights reserved.
      </p>
    </div>
  )
}

export default function Settings() {
  const { settings, saveSettings, resetDemo, vehicles, articles } = useData()
  const toast = useToast()
  const [form, setForm] = useState(settings)
  const [errors, setErrors] = useState({})
  const [confirmReset, setConfirmReset] = useState(false)

  const dirty = JSON.stringify(form) !== JSON.stringify(settings)

  const storageKB = useMemo(() => {
    try {
      return Math.round((localStorage.getItem('motorbase:data:v2')?.length ?? 0) / 1024)
    } catch {
      return 0
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings, vehicles, articles])

  const set = (key) => (value) => {
    setForm((f) => ({ ...f, [key]: value }))
    if (errors[key]) setErrors(({ [key]: _, ...rest }) => rest)
  }
  const bind = (key) => ({ value: form[key] ?? '', onChange: (e) => set(key)(e.target.value) })

  const submit = (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.shopName.trim()) errs.shopName = '請輸入車行名稱'
    if (form.phone && !/^[\d\s()+#-]{8,20}$/.test(form.phone)) errs.phone = '電話格式不正確'
    for (const k of ['line', 'facebook', 'instagram', 'siteUrl']) {
      if (form[k] && !URL_RE.test(form[k])) errs[k] = '請輸入完整網址（以 https:// 開頭）'
    }
    if (!form.siteUrl) errs.siteUrl = '請輸入網站網址'
    setErrors(errs)
    if (Object.keys(errs).length) return toast('請檢查標示紅色的欄位', 'error')
    saveSettings({ ...form, shopName: form.shopName.trim() })
    toast('網站設定已儲存')
  }

  return (
    <form onSubmit={submit} noValidate>
      <PageHeader
        eyebrow="Settings"
        title="基本設定"
        subtitle="網站前台會使用這些資訊顯示車行資料與聯絡方式"
        actions={
          <>
            {dirty && (
              <button type="button" className="btn-ghost" onClick={() => setForm(settings)}>
                還原
              </button>
            )}
            <button type="submit" className="btn-primary" disabled={!dirty}>
              <Save className="size-4" />
              儲存設定
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <Section title="車行資訊">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-[180px_1fr]">
              <Field label="Logo" hint="建議使用透明背景 PNG" className="max-w-[180px]">
                <SingleImageUpload value={form.logo} onChange={set('logo')} aspect="aspect-square" label="上傳 Logo" fit="contain" maxSize={400} />
              </Field>
              <div className="space-y-4">
                <Field label="車行名稱" required error={errors.shopName}>
                  <IconInput icon={Store} placeholder="MOTORBASE" {...bind('shopName')} invalid={errors.shopName} maxLength={30} />
                </Field>
                <Field label="網站網址" required error={errors.siteUrl} hint="用於 SEO 預覽與前台連結">
                  <IconInput icon={Globe} placeholder="https://www.example.com" {...bind('siteUrl')} invalid={errors.siteUrl} />
                </Field>
                <Field label="標語">
                  <input className="input" placeholder="Your Inventory. Your Stories. Your Business." {...bind('tagline')} maxLength={60} />
                </Field>
              </div>
            </div>
          </Section>

          <Section title="聯絡方式">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="聯絡電話" error={errors.phone}>
                <IconInput icon={Phone} type="tel" placeholder="02-2345-6789" {...bind('phone')} invalid={errors.phone} />
              </Field>
              <Field label="LINE 聯絡連結" error={errors.line}>
                <IconInput icon={LineIcon} placeholder="https://line.me/R/ti/p/@yourshop" {...bind('line')} invalid={errors.line} />
              </Field>
              <Field label="地址" className="sm:col-span-2">
                <IconInput icon={MapPin} placeholder="台北市內湖區瑞光路 168 號" {...bind('address')} />
              </Field>
            </div>
          </Section>

          <Section title="社群連結">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Facebook" error={errors.facebook}>
                <IconInput icon={FacebookIcon} placeholder="https://www.facebook.com/yourshop" {...bind('facebook')} invalid={errors.facebook} />
              </Field>
              <Field label="Instagram" error={errors.instagram}>
                <IconInput icon={InstagramIcon} placeholder="https://www.instagram.com/yourshop" {...bind('instagram')} invalid={errors.instagram} />
              </Field>
            </div>
          </Section>
        </div>

        <aside className="space-y-6">
          <div className="xl:sticky xl:top-8">
            <p className="mb-3 text-sm font-semibold text-navy-900">前台頁尾預覽</p>
            <FooterPreview s={form} />

            <div className="card mt-6 p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                <Database className="size-4 text-slate-400" />
                示範資料
              </p>
              <p className="mt-1.5 text-xs leading-5 text-slate-500">
                這是作品集版本，沒有串接 API，所有資料都存在你的瀏覽器（localStorage）中，目前使用約 <span className="num font-semibold text-navy-900">{storageKB} KB</span>
                ，上限約 5 MB。
              </p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-navy-900" style={{ width: `${Math.min(100, (storageKB / 5120) * 100)}%` }} />
              </div>
              <button type="button" className="btn-outline mt-4 w-full text-red-600 hover:border-red-200 hover:bg-red-50" onClick={() => setConfirmReset(true)}>
                <RotateCcw className="size-4" />
                重置示範資料
              </button>
            </div>
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="重置所有示範資料？"
        message="所有車輛、文章與設定都會恢復成初始狀態，你新增或修改的內容將會遺失。"
        confirmText="確認重置"
        onConfirm={() => {
          resetDemo()
          // 等 context 更新後同步表單
          setTimeout(() => window.location.reload(), 50)
        }}
      />
    </form>
  )
}
