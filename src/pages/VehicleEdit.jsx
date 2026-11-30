import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CarFront, Eye, PencilLine, Save, Trash2 } from 'lucide-react'
import { useData } from '../store/DataContext'
import { useToast } from '../store/ToastContext'
import { Badge, ConfirmDialog, EmptyState, Field, Section, Segmented, Select } from '../components/ui'
import ImageUploader from '../components/ImageUploader'
import VehiclePreview from '../components/VehiclePreview'
import { BRANDS, COLORS, FUELS, TRANSMISSIONS, VEHICLE_STATUS, YEARS, vehicleStatus } from '../data/options'
import { formatDate, formatNumber, vehicleName } from '../utils/format'

const EMPTY = {
  brand: '',
  model: '',
  year: '',
  price: '',
  mileage: '',
  displacement: '',
  transmission: '自排',
  fuel: '汽油',
  color: '',
  description: '',
  images: [],
  status: 'unpublished',
}

/** 千分位數字輸入 */
function NumberInput({ value, onChange, suffix, invalid, ...props }) {
  return (
    <div className="relative">
      <input
        {...props}
        inputMode="numeric"
        className={`input num ${suffix ? 'pr-12' : ''} ${invalid ? 'input-error' : ''}`}
        value={value === '' || value == null ? '' : formatNumber(value)}
        onChange={(e) => {
          const digits = e.target.value.replace(/[^\d]/g, '').slice(0, 10)
          onChange(digits === '' ? '' : Number(digits))
        }}
      />
      {suffix && <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-slate-400">{suffix}</span>}
    </div>
  )
}

function validate(f) {
  const e = {}
  if (!f.brand) e.brand = '請選擇品牌'
  if (!f.model.trim()) e.model = '請輸入型號'
  if (!f.year) e.year = '請選擇年份'
  if (f.price === '' || f.price <= 0) e.price = '請輸入售價'
  if (f.mileage === '') e.mileage = '請輸入里程數'
  if (f.fuel !== '純電' && (f.displacement === '' || f.displacement <= 0)) e.displacement = '請輸入排氣量'
  if (!f.color) e.color = '請選擇車身顏色'
  if (vehicleStatus(f.status).visible && f.images.length === 0) e.images = '會顯示在前台的車輛至少需要一張照片'
  return e
}

export default function VehicleEdit() {
  const { id } = useParams()
  const { vehicles, saveVehicle, deleteVehicle } = useData()
  const toast = useToast()
  const navigate = useNavigate()

  const original = useMemo(() => (id ? vehicles.find((v) => v.id === id) : null), [id, vehicles])
  const [form, setForm] = useState(() => (original ? structuredClone(original) : EMPTY))
  const [errors, setErrors] = useState({})
  const [tab, setTab] = useState('edit') // 手機 / 平板用
  const [confirm, setConfirm] = useState(null) // 'delete' | 'leave'

  const isNew = !id
  // 只比對可編輯欄位，避免 updatedAt 等系統欄位造成誤判
  const snapshot = (o) => JSON.stringify(Object.keys(EMPTY).map((k) => o?.[k]))
  const dirty = snapshot(form) !== snapshot(original ?? EMPTY)

  if (id && !original) {
    return (
      <div className="card">
        <EmptyState
          icon={CarFront}
          title="找不到這台車輛"
          description="它可能已經被刪除。"
          action={
            <Link to="/vehicles" className="btn-dark">
              回到車輛列表
            </Link>
          }
        />
      </div>
    )
  }

  const set = (key) => (value) => {
    setForm((f) => {
      const next = { ...f, [key]: value }
      if (key === 'fuel' && value === '純電') {
        next.displacement = 0
        next.transmission = '電動單速'
      }
      return next
    })
    if (errors[key]) setErrors(({ [key]: _, ...rest }) => rest)
  }
  const bindInput = (key) => ({ value: form[key], onChange: (e) => set(key)(e.target.value) })

  const submit = (e) => {
    e?.preventDefault()
    const errs = validate(form)
    setErrors(errs)
    if (Object.keys(errs).length) {
      toast('請檢查標示紅色的欄位', 'error')
      setTab('edit')
      // 捲動到第一個錯誤欄位
      requestAnimationFrame(() => document.querySelector('[aria-invalid="true"], .input-error')?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
      return
    }
    const clean = { ...form, model: form.model.trim() }
    setForm(clean)
    const savedId = saveVehicle(clean)
    toast(isNew ? `已新增 ${vehicleName(form)}` : '變更已儲存')
    if (isNew) navigate(`/vehicles/${savedId}`, { replace: true })
  }

  const leave = () => (dirty ? setConfirm('leave') : navigate('/vehicles'))
  const ev = form.fuel === '純電'

  return (
    <form onSubmit={submit} noValidate>
      {/* 頁首（黏在頂部） */}
      <div className="sticky top-14 z-10 -mx-4 mb-6 border-b border-line bg-canvas/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:top-0 lg:-mx-10 lg:px-10">
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={leave} className="icon-btn" aria-label="返回">
            <ArrowLeft className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-slate-500">
              車輛管理 / {isNew ? '新增' : '編輯'}
              {!isNew && <span className="hidden sm:inline">・最後更新 {formatDate(original.updatedAt)}</span>}
            </p>
            <h1 className="truncate text-lg font-bold text-navy-900">{isNew ? '新增車輛' : vehicleName(original)}</h1>
          </div>
          <div className="flex items-center gap-2">
            {!isNew && (
              <button type="button" className="icon-btn hover:bg-red-50 hover:text-red-600" onClick={() => setConfirm('delete')} title="刪除車輛">
                <Trash2 className="size-4" />
              </button>
            )}
            <button type="button" className="btn-outline hidden sm:inline-flex" onClick={leave}>
              取消
            </button>
            <button type="submit" className="btn-primary" disabled={!isNew && !dirty}>
              <Save className="size-4" />
              {isNew ? '建立車輛' : '儲存變更'}
            </button>
          </div>
        </div>
      </div>

      {/* 小螢幕：編輯 / 預覽切換 */}
      <div className="mb-4 xl:hidden">
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: 'edit', label: '編輯資料', icon: <PencilLine className="size-4" /> },
            { value: 'preview', label: '前台預覽', icon: <Eye className="size-4" /> },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <div className={`min-w-0 space-y-6 ${tab === 'edit' ? '' : 'hidden xl:block'}`}>
          {/* 車輛狀態 */}
          <Section title="車輛狀態" description={vehicleStatus(form.status).desc}>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="車輛狀態">
              {Object.entries(VEHICLE_STATUS).map(([key, s]) => {
                const on = form.status === key
                return (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => set('status')(key)}
                    className={`flex flex-col items-start gap-1.5 rounded-lg border px-3 py-2.5 text-left transition ${
                      on ? 'border-accent-500 bg-accent-50/60 ring-2 ring-accent-500/20' : 'border-line bg-white hover:border-slate-300'
                    }`}
                  >
                    <Badge tone={s.tone}>{s.label}</Badge>
                    <span className="text-[11px] text-slate-500">{s.visible ? '前台顯示' : '前台隱藏'}</span>
                  </button>
                )
              })}
            </div>
          </Section>

          <Section title="基本資料" description="前台列表與搜尋會使用這些資訊">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="車輛品牌" required error={errors.brand}>
                <Select {...bindInput('brand')} aria-invalid={!!errors.brand}>
                  <option value="">請選擇品牌</option>
                  {BRANDS.map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </Select>
              </Field>
              <Field label="車輛型號" required error={errors.model}>
                <input className={`input ${errors.model ? 'input-error' : ''}`} placeholder="例：Camry 2.5 Hybrid 尊爵" {...bindInput('model')} maxLength={60} />
              </Field>
              <Field label="出廠年份" required error={errors.year}>
                <Select value={form.year} onChange={(e) => set('year')(Number(e.target.value) || '')} aria-invalid={!!errors.year}>
                  <option value="">請選擇年份</option>
                  {YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="售價" required error={errors.price} hint={form.price ? `約 ${(form.price / 10000).toFixed(1)} 萬` : null}>
                <NumberInput value={form.price} onChange={set('price')} suffix="NT$" placeholder="758,000" invalid={errors.price} />
              </Field>
            </div>
          </Section>

          <Section title="車輛規格">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="里程數" required error={errors.mileage}>
                <NumberInput value={form.mileage} onChange={set('mileage')} suffix="km" placeholder="35,000" invalid={errors.mileage} />
              </Field>
              <Field label="排氣量" required={!ev} error={errors.displacement} hint={ev ? '純電車不需填寫排氣量' : null}>
                <NumberInput value={ev ? '' : form.displacement} onChange={set('displacement')} suffix="cc" placeholder={ev ? '—' : '1,998'} disabled={ev} invalid={errors.displacement} />
              </Field>
              <Field label="變速系統" required>
                <Select {...bindInput('transmission')}>
                  {TRANSMISSIONS.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </Select>
              </Field>
              <Field label="燃料類型" required>
                <Select {...bindInput('fuel')}>
                  {FUELS.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field label="車身顏色" required error={errors.color} className="mt-5">
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="車身顏色">
                {COLORS.map((c) => {
                  const on = form.color === c.name
                  return (
                    <button
                      key={c.name}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => set('color')(c.name)}
                      className={`flex items-center gap-2 rounded-full border py-1.5 pr-3 pl-1.5 text-xs font-medium transition ${
                        on ? 'border-accent-500 bg-accent-50 text-accent-700 ring-2 ring-accent-500/20' : 'border-line bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <span className="size-5 rounded-full ring-1 ring-black/10" style={{ background: c.hex }} />
                      {c.name}
                    </button>
                  )
                })}
              </div>
            </Field>
          </Section>

          <Section title="車輛照片" description="第一張會作為列表與前台的封面照片">
            <ImageUploader value={form.images} onChange={set('images')} error={errors.images} />
          </Section>

          <Section title="車輛描述" aside={<span className="num text-xs text-slate-400">{form.description.length} / 1000</span>}>
            <textarea
              className="input min-h-40 resize-y leading-6"
              placeholder="描述車況、配備、保養紀錄、保固等資訊，吸引買家詢問…"
              maxLength={1000}
              {...bindInput('description')}
            />
          </Section>
        </div>

        {/* 前台預覽 */}
        <div className={`min-w-0 ${tab === 'preview' ? '' : 'hidden xl:block'}`}>
          <div className="xl:sticky xl:top-24">
            <div className="mb-3 flex items-center justify-between">
              <p className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                <Eye className="size-4 text-accent-500" />
                前台預覽
              </p>
              <span className="text-xs text-slate-400">即時反映編輯內容</span>
            </div>
            <VehiclePreview vehicle={{ ...form, id: original?.id }} />
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirm === 'delete'}
        onClose={() => setConfirm(null)}
        title="確定要刪除這台車輛嗎？"
        message={
          <>
            <span className="font-medium text-navy-900">{original && vehicleName(original)}</span> 的資料與照片將被永久刪除，此操作無法復原。
          </>
        }
        onConfirm={() => {
          deleteVehicle(original.id)
          toast('車輛已刪除')
          navigate('/vehicles', { replace: true })
        }}
      />
      <ConfirmDialog
        open={confirm === 'leave'}
        onClose={() => setConfirm(null)}
        title="放棄尚未儲存的變更？"
        message="離開後，這次編輯的內容將不會被保存。"
        confirmText="放棄變更"
        onConfirm={() => navigate('/vehicles')}
      />
    </form>
  )
}
