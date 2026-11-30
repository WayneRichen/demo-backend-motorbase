import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DndContext, KeyboardSensor, PointerSensor, TouchSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core'
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { restrictToVerticalAxis } from '../utils/dnd'
import { CSS } from '@dnd-kit/utilities'
import { ArrowDownUp, CarFront, Download, Eye, GripVertical, ListOrdered, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { useData } from '../store/DataContext'
import { useToast } from '../store/ToastContext'
import { Badge, Checkbox, ConfirmDialog, EmptyState, PageHeader, Segmented, Select } from '../components/ui'
import StatusPicker from '../components/StatusPicker'
import { VEHICLE_STATUS, vehicleStatus } from '../data/options'
import { downloadCSV } from '../utils/csv'
import { coverOf, formatDate, formatMileage, formatNumber, formatPrice, vehicleName } from '../utils/format'

/* ---------------- 排序模式：拖曳列 ---------------- */
function SortableRow({ vehicle, index }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: vehicle.id })
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex items-center gap-3 border-b border-line bg-white px-3 py-2.5 last:border-b-0 sm:px-5 ${
        isDragging ? 'relative z-10 rounded-lg shadow-xl ring-2 ring-accent-500' : ''
      }`}
    >
      <button
        {...attributes}
        {...listeners}
        className="flex size-8 cursor-grab touch-none items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-navy-900 active:cursor-grabbing"
        aria-label={`拖曳調整 ${vehicleName(vehicle)} 的順序`}
      >
        <GripVertical className="size-4" />
      </button>
      <span className="num w-6 text-center text-sm font-semibold text-slate-400">{index + 1}</span>
      <img src={coverOf(vehicle)} alt="" className="h-11 w-16 rounded-md bg-slate-100 object-cover" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-navy-900">{vehicleName(vehicle)}</p>
        <p className="num text-xs text-slate-500">
          {vehicle.year}・{formatPrice(vehicle.price)}
        </p>
      </div>
      <Badge tone={vehicleStatus(vehicle.status).tone}>{vehicleStatus(vehicle.status).label}</Badge>
    </li>
  )
}

function SortMode({ vehicles, onCancel, onSave }) {
  const [items, setItems] = useState(vehicles)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const changed = items.some((v, i) => v.id !== vehicles[i].id)

  const onDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return
    setItems((list) => arrayMove(list, list.findIndex((x) => x.id === active.id), list.findIndex((x) => x.id === over.id)))
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-line bg-navy-900 px-5 py-4 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="flex items-center gap-2 font-semibold">
            <ListOrdered className="size-4 text-accent-500" />
            調整前台車輛顯示順序
          </p>
          <p className="mt-0.5 text-xs text-slate-400">拖曳左側把手調整順序，越上面在前台越先顯示。下架的車輛不會出現在前台。</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-ghost border border-white/15 text-slate-200 hover:bg-white/10 hover:text-white" onClick={onCancel}>
            取消
          </button>
          <button className="btn-primary" disabled={!changed} onClick={() => onSave(items.map((x) => x.id))}>
            儲存排序
          </button>
        </div>
      </div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd} modifiers={[restrictToVerticalAxis]}>
        <SortableContext items={items.map((x) => x.id)} strategy={verticalListSortingStrategy}>
          <ul>
            {items.map((v, i) => (
              <SortableRow key={v.id} vehicle={v} index={i} />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
    </div>
  )
}

/* ---------------- 列表頁 ---------------- */
export default function Vehicles() {
  const { vehicles, setVehiclesStatus, deleteVehicle, reorderVehicles } = useData()
  const toast = useToast()
  const navigate = useNavigate()

  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [sort, setSort] = useState('order')
  const [selected, setSelected] = useState(new Set())
  const [toDelete, setToDelete] = useState(null)
  const [sortMode, setSortMode] = useState(false)

  const ordered = useMemo(() => [...vehicles].sort((a, b) => a.order - b.order), [vehicles])

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    let out = ordered.filter((v) => {
      if (status !== 'all' && v.status !== status) return false
      if (!q) return true
      return `${v.brand} ${v.model}`.toLowerCase().includes(q)
    })
    if (sort === 'price-asc') out = [...out].sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') out = [...out].sort((a, b) => b.price - a.price)
    if (sort === 'views') out = [...out].sort((a, b) => b.views - a.views)
    if (sort === 'newest') out = [...out].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    return out
  }, [ordered, query, status, sort])

  const counts = { all: vehicles.length }
  for (const key of Object.keys(VEHICLE_STATUS)) counts[key] = vehicles.filter((v) => v.status === key).length

  // 只保留目前列表中看得到的勾選
  const visibleSelected = list.filter((v) => selected.has(v.id))
  const allChecked = list.length > 0 && visibleSelected.length === list.length

  const toggleOne = (id, on) =>
    setSelected((s) => {
      const n = new Set(s)
      on ? n.add(id) : n.delete(id)
      return n
    })
  const toggleAll = (on) => setSelected(on ? new Set(list.map((v) => v.id)) : new Set())

  const batch = (next) => {
    const ids = visibleSelected.map((v) => v.id)
    setVehiclesStatus(ids, next)
    toast(`已將 ${ids.length} 台車輛設為「${VEHICLE_STATUS[next].label}」`)
    setSelected(new Set())
  }

  const exportCSV = () => {
    const rows = (visibleSelected.length ? visibleSelected : list).map((v) => [
      v.order + 1,
      v.brand,
      v.model,
      v.year,
      v.price,
      v.mileage,
      v.fuel === '純電' ? '' : v.displacement,
      v.transmission,
      v.fuel,
      v.color,
      vehicleStatus(v.status).label,
      v.views,
      v.images.length,
      formatDate(v.createdAt),
    ])
    const d = new Date()
    const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
    downloadCSV(
      `motorbase-vehicles-${stamp}.csv`,
      ['前台排序', '品牌', '型號', '年份', '售價(NT$)', '里程數(km)', '排氣量(cc)', '變速系統', '燃料類型', '車身顏色', '狀態', '瀏覽次數', '照片數', '建立日期'],
      rows,
    )
    toast(`已匯出 ${rows.length} 筆車輛資料`)
  }

  const filtered = query || status !== 'all'

  return (
    <>
      <PageHeader
        eyebrow="Vehicles"
        title="車輛管理"
        subtitle={`共 ${vehicles.length} 台車輛・上架 ${counts.published}・已預訂 ${counts.reserved}・已售出 ${counts.sold}`}
        actions={
          !sortMode && (
            <>
              <button className="btn-outline" onClick={exportCSV} disabled={!list.length}>
                <Download className="size-4" />
                匯出 CSV
              </button>
              <button
                className="btn-outline"
                onClick={() => {
                  setSelected(new Set())
                  setSortMode(true)
                }}
              >
                <ListOrdered className="size-4" />
                調整排序
              </button>
              <Link to="/vehicles/new" className="btn-primary">
                <Plus className="size-4" />
                新增車輛
              </Link>
            </>
          )
        }
      />

      {sortMode ? (
        <SortMode
          vehicles={ordered}
          onCancel={() => setSortMode(false)}
          onSave={(ids) => {
            reorderVehicles(ids)
            setSortMode(false)
            setSort('order')
            toast('前台顯示順序已更新')
          }}
        />
      ) : (
        <div className="card overflow-hidden">
          {/* 工具列 */}
          <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="thin-scroll -mx-1 overflow-x-auto px-1">
              <Segmented
                value={status}
                onChange={(s) => {
                  setStatus(s)
                  setSelected(new Set())
                }}
                options={[
                  { value: 'all', label: '全部', count: counts.all },
                  ...Object.entries(VEHICLE_STATUS).map(([value, s]) => ({ value, label: s.label, count: counts[value] })),
                ]}
              />
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                <input className="input pl-9" placeholder="搜尋品牌、型號…" value={query} onChange={(e) => setQuery(e.target.value)} />
                {query && (
                  <button onClick={() => setQuery('')} className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700" aria-label="清除搜尋">
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
              <Select value={sort} onChange={(e) => setSort(e.target.value)} className="sm:w-44" aria-label="排序方式">
                <option value="order">前台顯示順序</option>
                <option value="price-asc">售價：低 → 高</option>
                <option value="price-desc">售價：高 → 低</option>
                <option value="views">瀏覽次數最多</option>
                <option value="newest">最新建立</option>
              </Select>
            </div>
          </div>

          {/* 批次操作列 */}
          {visibleSelected.length > 0 && (
            <div className="animate-fade flex flex-wrap items-center gap-2 border-b border-accent-200 bg-accent-50 px-4 py-2.5">
              <span className="mr-1 text-sm font-medium text-accent-700">已選取 {visibleSelected.length} 台</span>
              <span className="text-xs text-slate-500">批次設為</span>
              {Object.entries(VEHICLE_STATUS).map(([key, s]) => (
                <button key={key} className={`${key === 'published' ? 'btn-dark' : 'btn-outline'} px-3 py-1.5 text-xs`} onClick={() => batch(key)}>
                  {s.label}
                </button>
              ))}
              <span className="mx-1 hidden h-5 w-px bg-accent-200 sm:block" />
              <button className="btn-outline px-3 py-1.5 text-xs" onClick={exportCSV}>
                <Download className="size-3.5" />
                匯出選取
              </button>
              <button className="btn-ghost ml-auto px-3 py-1.5 text-xs" onClick={() => setSelected(new Set())}>
                取消選取
              </button>
            </div>
          )}

          {list.length === 0 ? (
            <EmptyState
              icon={filtered ? Search : CarFront}
              title={filtered ? '找不到符合條件的車輛' : '還沒有任何車輛'}
              description={filtered ? '試試其他關鍵字，或切換狀態篩選。' : '新增第一台車輛，開始經營你的線上車庫。'}
              action={
                filtered ? (
                  <button
                    className="btn-outline"
                    onClick={() => {
                      setQuery('')
                      setStatus('all')
                    }}
                  >
                    清除篩選
                  </button>
                ) : (
                  <Link to="/vehicles/new" className="btn-primary">
                    <Plus className="size-4" />
                    新增車輛
                  </Link>
                )
              }
            />
          ) : (
            <>
              {/* 桌機：表格 */}
              <div className="thin-scroll hidden overflow-x-auto md:block">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-line bg-slate-50/70 text-left text-xs font-medium text-slate-500">
                      <th className="w-10 py-3 pl-4">
                        <Checkbox checked={allChecked} indeterminate={visibleSelected.length > 0 && !allChecked} onChange={toggleAll} label="全選" />
                      </th>
                      <th className="px-3 py-3 font-medium">車輛</th>
                      <th className="px-3 py-3 font-medium">年份</th>
                      <th className="px-3 py-3 font-medium">
                        <button
                          className={`inline-flex items-center gap-1 hover:text-navy-900 ${sort.startsWith('price') ? 'text-accent-600' : ''}`}
                          onClick={() => setSort(sort === 'price-asc' ? 'price-desc' : 'price-asc')}
                        >
                          售價
                          <ArrowDownUp className="size-3" />
                        </button>
                      </th>
                      <th className="px-3 py-3 font-medium">里程數</th>
                      <th className="px-3 py-3 font-medium">瀏覽次數</th>
                      <th className="px-3 py-3 font-medium">狀態</th>
                      <th className="py-3 pr-4 pl-3 text-right font-medium">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {list.map((v) => {
                      const checked = selected.has(v.id)
                      return (
                        <tr key={v.id} className={`border-b border-line transition last:border-b-0 ${checked ? 'bg-accent-50/50' : 'hover:bg-slate-50/70'}`}>
                          <td className="py-3 pl-4">
                            <Checkbox checked={checked} onChange={(c) => toggleOne(v.id, c)} label={`選取 ${vehicleName(v)}`} />
                          </td>
                          <td className="px-3 py-3">
                            <Link to={`/vehicles/${v.id}`} className="group flex items-center gap-3">
                              <div className="relative h-12 w-[72px] shrink-0 overflow-hidden rounded-md bg-slate-100">
                                <img src={coverOf(v)} alt="" className="size-full object-cover" loading="lazy" />
                                {v.images.length > 1 && (
                                  <span className="num absolute right-1 bottom-1 rounded bg-navy-950/70 px-1 text-[10px] text-white">{v.images.length}</span>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate font-medium text-navy-900 group-hover:text-accent-600">{vehicleName(v)}</p>
                                <p className="mt-0.5 truncate text-xs text-slate-500">
                                  {v.transmission}・{v.fuel}・{v.color}
                                </p>
                              </div>
                            </Link>
                          </td>
                          <td className="num px-3 py-3 text-slate-600">{v.year}</td>
                          <td className="num px-3 py-3 font-semibold whitespace-nowrap text-navy-900">{formatPrice(v.price)}</td>
                          <td className="num px-3 py-3 whitespace-nowrap text-slate-600">{formatMileage(v.mileage)}</td>
                          <td className="num px-3 py-3 text-slate-600">
                            <span className="inline-flex items-center gap-1.5">
                              <Eye className="size-3.5 text-slate-400" />
                              {formatNumber(v.views)}
                            </span>
                          </td>
                          <td className="px-3 py-3">
                            <StatusPicker
                              value={v.status}
                              onChange={(next) => {
                                setVehiclesStatus([v.id], next)
                                toast(`${vehicleName(v)} 已設為「${VEHICLE_STATUS[next].label}」`)
                              }}
                            />
                          </td>
                          <td className="py-3 pr-4 pl-3">
                            <div className="flex justify-end gap-1">
                              <button className="icon-btn" title="編輯" onClick={() => navigate(`/vehicles/${v.id}`)}>
                                <Pencil className="size-4" />
                              </button>
                              <button className="icon-btn hover:bg-red-50 hover:text-red-600" title="刪除" onClick={() => setToDelete(v)}>
                                <Trash2 className="size-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {/* 手機：卡片 */}
              <div className="divide-y divide-line md:hidden">
                <label className="flex items-center gap-3 bg-slate-50/70 px-4 py-2.5 text-xs text-slate-500">
                  <Checkbox checked={allChecked} indeterminate={visibleSelected.length > 0 && !allChecked} onChange={toggleAll} label="全選" />
                  全選（{list.length}）
                </label>
                {list.map((v) => {
                  return (
                    <div key={v.id} className={`flex gap-3 p-4 ${selected.has(v.id) ? 'bg-accent-50/50' : ''}`}>
                      <div className="pt-1">
                        <Checkbox checked={selected.has(v.id)} onChange={(c) => toggleOne(v.id, c)} label={`選取 ${vehicleName(v)}`} />
                      </div>
                      <Link to={`/vehicles/${v.id}`} className="shrink-0">
                        <img src={coverOf(v)} alt="" className="h-16 w-24 rounded-md bg-slate-100 object-cover" />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <Link to={`/vehicles/${v.id}`} className="block truncate text-sm font-semibold text-navy-900">
                          {vehicleName(v)}
                        </Link>
                        <p className="num mt-0.5 text-xs text-slate-500">
                          {v.year}・{formatMileage(v.mileage)}・
                          <Eye className="inline size-3" /> {formatNumber(v.views)}
                        </p>
                        <p className="num mt-1 text-sm font-bold text-accent-600">{formatPrice(v.price)}</p>
                        <div className="mt-2 flex items-center justify-between">
                          <StatusPicker
                            value={v.status}
                            onChange={(next) => {
                              setVehiclesStatus([v.id], next)
                              toast(`${vehicleName(v)} 已設為「${VEHICLE_STATUS[next].label}」`)
                            }}
                          />
                          <div className="flex gap-1">
                            <button className="icon-btn" onClick={() => navigate(`/vehicles/${v.id}`)} aria-label="編輯">
                              <Pencil className="size-4" />
                            </button>
                            <button className="icon-btn hover:text-red-600" onClick={() => setToDelete(v)} aria-label="刪除">
                              <Trash2 className="size-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>
      )}

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="確定要刪除這台車輛嗎？"
        message={
          toDelete && (
            <>
              <span className="font-medium text-navy-900">
                {toDelete.year} {vehicleName(toDelete)}
              </span>{' '}
              的資料與 {toDelete.images.length} 張照片將被永久刪除，此操作無法復原。
            </>
          )
        }
        onConfirm={() => {
          deleteVehicle(toDelete.id)
          setSelected((s) => {
            const n = new Set(s)
            n.delete(toDelete.id)
            return n
          })
          toast('車輛已刪除')
        }}
      />
    </>
  )
}
